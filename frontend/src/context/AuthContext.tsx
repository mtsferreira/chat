import { createContext, useState, ReactNode, useEffect } from "react"

type User = {
	id: number
	name: string
	email: string
	avatar?: string | null
}

type AuthContextType = {
	user: User | null
	setUser: (user: User | null) => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [user, setUser] = useState<User | null>(null)

	// Ao montar, tenta pegar user do localStorage
	useEffect(() => {
		const storedUser = localStorage.getItem("user")
		if (storedUser) setUser(JSON.parse(storedUser))
	}, [])

	return (
		<AuthContext.Provider value={{ user, setUser }}>
			{children}
		</AuthContext.Provider>
	)
}
