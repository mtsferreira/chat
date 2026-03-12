import type { AppProps } from "next/app"
import { AuthProvider } from "@/context/AuthContext"
import "@/styles/globals.css"
import { useEffect, useContext, useCallback } from "react"
import { AuthContext } from "@/context/AuthContext"
import { useRouter } from "next/router"

// Componente interno que tem acesso ao contexto
function AppInner({ Component, pageProps }: AppProps) {
	const router = useRouter()
	const context = useContext(AuthContext)

	const handleSessionExpired = useCallback(async () => {
		if (!context) return
		context.setSessionExpired(true)
		// Limpa o estado do usuário e redireciona
		context.setUser(null)
		await router.push("/login")
	}, [context, router])

	useEffect(() => {
		window.addEventListener("session-expired", handleSessionExpired)
		return () => {
			window.removeEventListener("session-expired", handleSessionExpired)
		}
	}, [handleSessionExpired])

	return (
		<>
			<Component {...pageProps} />

			{/* Popup de sessão expirada */}
			{context?.sessionExpired && (
				<div
					style={{
						position: "fixed",
						inset: 0,
						background: "rgba(0,0,0,0.7)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						zIndex: 9999,
						backdropFilter: "blur(4px)",
					}}
				>
					<div
						style={{
							background: "rgba(22,22,31,0.98)",
							border: "1px solid rgba(248,113,113,0.3)",
							borderRadius: "16px",
							padding: "32px 36px",
							maxWidth: "380px",
							width: "100%",
							margin: "16px",
							textAlign: "center",
							boxShadow: "0 24px 64px rgba(0,0,0,0.7)",
						}}
					>
						<div
							style={{
								width: "52px",
								height: "52px",
								background: "rgba(248,113,113,0.1)",
								border: "1px solid rgba(248,113,113,0.25)",
								borderRadius: "14px",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								margin: "0 auto 20px",
							}}
						>
							<svg viewBox="0 0 20 20" fill="#f87171" style={{ width: "24px", height: "24px" }}>
								<path
									fillRule="evenodd"
									d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
									clipRule="evenodd"
								/>
							</svg>
						</div>
						<h2
							style={{
								color: "#f87171",
								fontSize: "18px",
								fontWeight: "700",
								margin: "0 0 8px",
							}}
						>
							Sessão expirada
						</h2>
						<p
							style={{
								color: "var(--text-muted, #6b7280)",
								fontSize: "14px",
								margin: "0 0 24px",
								lineHeight: "1.5",
							}}
						>
							Sua sessão expirou por inatividade. Faça login novamente para continuar.
						</p>
						<button
							onClick={() => context.setSessionExpired(false)}
							style={{
								width: "100%",
								padding: "12px",
								background: "linear-gradient(135deg, #6366f1, #4f46e5)",
								border: "none",
								borderRadius: "10px",
								color: "white",
								fontSize: "14px",
								fontWeight: "600",
								cursor: "pointer",
								boxShadow: "0 4px 16px rgba(99,102,241,0.4)",
							}}
						>
							Ir para o login
						</button>
					</div>
				</div>
			)}
		</>
	)
}

export default function App(props: AppProps) {
	return (
		<AuthProvider>
			<AppInner {...props} />
		</AuthProvider>
	)
}
