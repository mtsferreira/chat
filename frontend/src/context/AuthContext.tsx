import { createContext, useState, ReactNode, useEffect, useCallback } from "react"

type User = {
	id: number
	name: string
	email: string
	avatar?: string | null
}

type AuthContextType = {
	user: User | null
	setUser: (user: User | null) => void
	logout: () => void
	sessionExpired: boolean
	setSessionExpired: (v: boolean) => void
	isAuthLoading: boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [user, setUserState] = useState<User | null>(null)
	const [sessionExpired, setSessionExpired] = useState(false)
	const [isAuthLoading, setIsAuthLoading] = useState(true)

	// Ao montar, tenta pegar user do localStorage
	useEffect(() => {
		const storedUser = localStorage.getItem("user")
		if (storedUser) setUserState(JSON.parse(storedUser))
		setIsAuthLoading(false)
	}, [])

	const setUser = useCallback((u: User | null) => {
		setUserState(u)
		if (u) {
			localStorage.setItem("user", JSON.stringify(u))
		} else {
			localStorage.removeItem("user")
		}
	}, [])

	const logout = useCallback(async () => {
		// Chama o back para limpar os cookies httpOnly do servidor
		try {
			await fetch("http://localhost:8000/chat/user/logout/", {
				method: "POST",
				credentials: "include",
			})
		} catch {
			// ignora erro de rede
		}
		setUserState(null)
		localStorage.removeItem("user")
	}, [])

	return (
		<AuthContext.Provider value={{ user, setUser, logout, sessionExpired, setSessionExpired, isAuthLoading }}>
			{children}
		</AuthContext.Provider>
	)
}
