import axios from "axios"

// Flag para evitar múltiplos refreshes simultâneos
let isRefreshing = false
let failedQueue: Array<{
	resolve: (value?: unknown) => void
	reject: (reason?: unknown) => void
}> = []

const processQueue = (error: unknown) => {
	failedQueue.forEach(({ resolve, reject }) => {
		if (error) {
			reject(error)
		} else {
			resolve()
		}
	})
	failedQueue = []
}

export const api = axios.create({
	baseURL: "http://localhost:8000/",
	headers: {
		"Content-Type": "application/json",
	},
	withCredentials: true, // sempre envia cookies httpOnly
})

// Interceptor de resposta: trata 401 automaticamente
api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error.config

		// Só intercepta 401 e evita loop infinito
		if (
			error.response?.status === 401 &&
			!originalRequest._retry &&
			// Não tenta refresh se a própria chamada for de refresh
			!originalRequest.url?.includes("/chat/user/refresh/") &&
			!originalRequest.url?.includes("/chat/user/login/")
		) {
			if (isRefreshing) {
				// Já existe um refresh em andamento — enfileira e aguarda
				return new Promise((resolve, reject) => {
					failedQueue.push({ resolve, reject })
				})
					.then(() => api(originalRequest))
					.catch((err) => Promise.reject(err))
			}

			originalRequest._retry = true
			isRefreshing = true

			try {
				// Tenta renovar o access token com o refresh token (no cookie)
				const res = await axios.post(
					"http://localhost:8000/chat/user/refresh/",
					{},
					{ 
						withCredentials: true,
						validateStatus: (status) => status < 500
					}
				)

				if (res.status === 401 || res.status === 403) {
					processQueue(new Error("Session expired"))
					window.dispatchEvent(new CustomEvent("session-expired"))
					return Promise.reject(new Error("Session expired"))
				}

				// Refresh funcionou — reprocessa a fila e reenvia a requisição original
				processQueue(null)
				return api(originalRequest)
			} catch (refreshError: unknown) {
				// Refresh falhou por rede
				processQueue(refreshError)


				// Dispara evento global para que o contexto possa mostrar o popup
				window.dispatchEvent(new CustomEvent("session-expired"))

				return Promise.reject(refreshError)
			} finally {
				isRefreshing = false
			}
		}

		return Promise.reject(error)
	},
)
