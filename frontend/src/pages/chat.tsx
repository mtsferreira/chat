import { useEffect, useState, useContext, useRef } from "react"
import { AuthContext } from "@/context/AuthContext"
import { api } from "@/services/api"
import Navbar from "@/components/Navbar"
import { useRouter } from "next/router"

type ChatUser = {
	id: number
	name: string
	email: string
	avatar?: string | null
}

type Message = {
	text: string
	sender: "me" | "them"
}

function getInitials(name: string) {
	return name
		.split(" ")
		.slice(0, 2)
		.map((n) => n[0])
		.join("")
		.toUpperCase()
}

function getAvatarColor(name: string) {
	const colors = [
		"linear-gradient(135deg,#6366f1,#818cf8)",
		"linear-gradient(135deg,#8b5cf6,#a78bfa)",
		"linear-gradient(135deg,#06b6d4,#38bdf8)",
		"linear-gradient(135deg,#10b981,#34d399)",
		"linear-gradient(135deg,#f59e0b,#fbbf24)",
		"linear-gradient(135deg,#ef4444,#f87171)",
		"linear-gradient(135deg,#ec4899,#f472b6)",
	]
	let hash = 0
	for (let i = 0; i < name.length; i++)
		hash = name.charCodeAt(i) + ((hash << 5) - hash)
	return colors[Math.abs(hash) % colors.length]
}

export default function Chat() {
	const context = useContext(AuthContext)
	const router = useRouter()
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState("")

	const [users, setUsers] = useState<ChatUser[]>([])
	const [activeChat, setActiveChat] = useState<ChatUser | null>(null)
	const [messages, setMessages] = useState<Message[]>([])
	const [inputText, setInputText] = useState("")
	const [sidebarOpen, setSidebarOpen] = useState(false)
	const socketRef = useRef<WebSocket | null>(null)
	const messagesEndRef = useRef<HTMLDivElement>(null)
	const inputRef = useRef<HTMLInputElement>(null)

	const [notifications, setNotifications] = useState<any[]>([])
	const [showNotificationPopup, setShowNotificationPopup] = useState<any | null>(null)
	const notifSocketRef = useRef<WebSocket | null>(null)
	const activeChatRef = useRef<ChatUser | null>(null)

	if (!context) return null
	const { user, isAuthLoading } = context

	useEffect(() => {
		const init = async () => {
			if (isAuthLoading) return // Não redireciona enquanto está lendo o storage

			try {
				if (!user) {
					// Usuário não está no contexto — redireciona para login
					router.push("/login")
					return
				}

				// Busca lista de usuários usando o client api (envia cookies automaticamente)
				const usersResponse = await api.get("/chat/users/")
				setUsers(
					usersResponse.data.filter(
						(u: ChatUser) => u.id !== user?.id,
					),
				)
			} catch {
				setError("Erro ao carregar dados.")
			} finally {
				setLoading(false)
			}
		}

		init()
	}, [user, router, isAuthLoading])

	useEffect(() => {
		activeChatRef.current = activeChat
	}, [activeChat])

	useEffect(() => {
		if (!user) return

		const ws = new WebSocket(`ws://localhost:8000/ws/notifications/${user.id}/`)

		ws.onmessage = (event) => {
			const data = JSON.parse(event.data)
			if (data.type === "notification") {
				const isCurrentChat = activeChatRef.current?.id === data.sender_id
				if (!isCurrentChat) {
					setShowNotificationPopup(data)
					setNotifications(prev => [...prev.filter(n => n.sender_id !== data.sender_id), data])
					setTimeout(() => setShowNotificationPopup(null), 5000)
				}
			}
		}

		notifSocketRef.current = ws

		return () => {
			ws.close()
		}
	}, [user])

	useEffect(() => {
		// 1. Bloqueio: Só executa se houver chat ativo e usuário logado
		if (!activeChat || !user) return

		// 2. Limpeza: Se já existia um socket aberto, fecha ele antes de iniciar outro
		if (socketRef.current) {
			socketRef.current.close()
		}

		// 3. Definição da Sala (padrão ID_menor e ID_maior)
		const ids = [user.id, activeChat.id].sort((a, b) => a - b)
		const roomName = `${ids[0]}_${ids[1]}`

		// 4. Função para carregar histórico e abrir conexão
		const startChat = async () => {
			try {
				// Parte A: Buscar Histórico usando o client api (com cookies)
				const historyRes = await api.get(
					`/chat/history/chat_${roomName}/`,
				)

				const formattedHistory = historyRes.data.map((m: any) => ({
					text: m.message,
					sender: m.sender_id === user.id ? "me" : "them",
				}))

				setMessages(formattedHistory)

				// Parte B: Iniciar WebSocket para novas mensagens
				const ws = new WebSocket(
					`ws://localhost:8000/ws/chat/${roomName}/`,
				)

				ws.onmessage = (event) => {
					const data = JSON.parse(event.data)
					const isMe = data.sender_id === user.id

					setMessages((prev) => [
						...prev,
						{
							text: data.message,
							sender: isMe ? "me" : "them",
						},
					])
				}

				ws.onclose = () =>
					console.log("Conexão encerrada para:", roomName)
				ws.onerror = () => console.error("Erro no WebSocket")

				socketRef.current = ws
			} catch (err) {
				console.error("Erro ao iniciar chat:", err)
				setError("Não foi possível carregar o histórico.")
			}
		}

		startChat()

		// 5. Cleanup Function: Fecha o socket quando mudar de chat ou sair da página
		return () => {
			if (socketRef.current) {
				socketRef.current.close()
			}
		}
	}, [activeChat, user])

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
	}, [messages])

	// No seu chat.tsx
	const sendMessage = () => {
		console.log("Tentando enviar...") // LOG 1

		if (!socketRef.current || !inputText.trim()) {
			console.error("Socket não existe ou input vazio", {
				socket: socketRef.current,
			})
			return
		}

		const messageData = {
			message: inputText,
			sender_id: user?.id,
		}

		console.log("Enviando via WebSocket:", messageData) // LOG 2
		socketRef.current.send(JSON.stringify(messageData))

		setInputText("")
		inputRef.current?.focus()
	}

	const handleChatSelect = (u: ChatUser) => {
		setActiveChat(u)
		setSidebarOpen(false)
		setShowNotificationPopup(null)
		setNotifications(prev => prev.filter(n => n.sender_id !== u.id))
	}

	if (loading)
		return (
			<div
				style={{ background: "var(--bg-primary)", minHeight: "100vh" }}
				className="flex items-center justify-center"
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: "16px",
					}}
				>
					<div
						style={{
							width: "48px",
							height: "48px",
							border: "3px solid rgba(99,102,241,0.2)",
							borderTopColor: "#6366f1",
							borderRadius: "50%",
							animation: "spin 0.8s linear infinite",
						}}
					/>
					<p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
						Carregando chat...
					</p>
				</div>
				<style>{`@keyframes spin { to { transform:rotate(360deg) } }`}</style>
			</div>
		)

	if (error)
		return (
			<div
				style={{ background: "var(--bg-primary)", minHeight: "100vh" }}
				className="flex items-center justify-center"
			>
				<div
					style={{
						background: "rgba(248,113,113,0.08)",
						border: "1px solid rgba(248,113,113,0.2)",
						borderRadius: "12px",
						padding: "20px 28px",
						color: "#f87171",
						fontSize: "14px",
					}}
				>
					{error}
				</div>
			</div>
		)

	return (
		<div
			style={{
				background: "var(--bg-primary)",
				height: "100vh",
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
			}}
		>
			<Navbar />

			{showNotificationPopup && (
				<div 
					className="notification-popup"
					onClick={() => {
						const u = users.find(u => u.id === showNotificationPopup.sender_id)
						if (u) handleChatSelect(u)
					}}
					style={{
						position: 'fixed',
						bottom: '24px',
						right: '24px',
						background: 'rgba(26,26,38,0.95)',
						border: '1px solid #6366f1',
						boxShadow: '0 8px 32px rgba(99,102,241,0.2)',
						padding: '16px',
						borderRadius: '12px',
						cursor: 'pointer',
						zIndex: 9999,
						display: 'flex',
						alignItems: 'center',
						gap: '12px',
						color: 'white'
					}}
				>
					<div style={{ background: '#6366f1', color: 'white', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
						🔔
					</div>
					<div>
						<p style={{ margin: 0, fontSize: '14px', fontWeight: 'bold' }}>Nova mensagem</p>
						<p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>{showNotificationPopup.content}</p>
					</div>
				</div>
			)}

			<div
				style={{
					flex: 1,
					display: "flex",
					overflow: "hidden",
					maxWidth: "1400px",
					width: "100%",
					margin: "0 auto",
					padding: "16px",
					gap: "16px",
					position: "relative",
				}}
			>
				{/* Mobile overlay */}
				{sidebarOpen && (
					<div
						onClick={() => setSidebarOpen(false)}
						style={{
							position: "fixed",
							inset: 0,
							background: "rgba(0,0,0,0.6)",
							zIndex: 40,
							display: "none",
						}}
						className="mobile-overlay"
					/>
				)}

				{/* Sidebar */}
				<aside
					style={{
						width: "300px",
						flexShrink: 0,
						background: "var(--bg-card)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "16px",
						display: "flex",
						flexDirection: "column",
						overflow: "hidden",
						boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
					}}
					className="sidebar"
				>
					{/* Sidebar header */}
					<div
						style={{
							padding: "18px 16px",
							borderBottom: "1px solid var(--border-subtle)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<div>
							<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
								<h2
									style={{
										color: "var(--text-primary)",
										fontWeight: "700",
										fontSize: "16px",
										margin: 0,
									}}
								>
									Conversas
								</h2>
								{notifications.length > 0 && (
									<div style={{ background: '#ef4444', color: 'white', fontSize: '10px', borderRadius: '10px', padding: '2px 6px', fontWeight: 'bold' }}>
										{notifications.length}
									</div>
								)}
							</div>
							<p
								style={{
									color: "var(--text-muted)",
									fontSize: "12px",
									margin: "2px 0 0",
								}}
							>
								{users.length} contato
								{users.length !== 1 ? "s" : ""}
							</p>
						</div>
						<div
							style={{
								width: "32px",
								height: "32px",
								background: notifications.length > 0 ? "rgba(239,68,68,0.1)" : "rgba(99,102,241,0.1)",
								border: notifications.length > 0 ? "1px solid rgba(239,68,68,0.2)" : "1px solid rgba(99,102,241,0.2)",
								borderRadius: "8px",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<svg
								viewBox="0 0 20 20"
								fill={notifications.length > 0 ? "#ef4444" : "#6366f1"}
								style={{ width: "16px", height: "16px" }}
							>
								<path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
							</svg>
						</div>
					</div>

					{/* User list */}
					<div style={{ flex: 1, overflowY: "auto" }}>
						{users.length === 0 ? (
							<div
								style={{
									padding: "32px 16px",
									textAlign: "center",
									color: "var(--text-muted)",
									fontSize: "13px",
								}}
							>
								Nenhum contato encontrado
							</div>
						) : (
							users.map((u) => {
								const isActive = activeChat?.id === u.id
								const userNotifs = notifications.filter(n => n.sender_id === u.id).length
								return (
									<div
										key={u.id}
										onClick={() => handleChatSelect(u)}
										style={{
											padding: "12px 16px",
											cursor: "pointer",
											display: "flex",
											alignItems: "center",
											gap: "12px",
											borderBottom:
												"1px solid var(--border-subtle)",
											background: isActive
												? "rgba(99,102,241,0.08)"
												: "transparent",
											borderLeft: isActive
												? "3px solid #6366f1"
												: "3px solid transparent",
											transition: "background 0.15s",
										}}
										onMouseEnter={(e) => {
											if (!isActive)
												e.currentTarget.style.background =
													"rgba(255,255,255,0.03)"
										}}
										onMouseLeave={(e) => {
											if (!isActive)
												e.currentTarget.style.background =
													"transparent"
										}}
									>
										{u.avatar ? (
											<img
												src={`http://localhost:8000${u.avatar}`}
												alt={u.name}
												style={{
													width: "40px",
													height: "40px",
													borderRadius: "50%",
													objectFit: "cover",
													flexShrink: 0,
													boxShadow:
														"0 2px 8px rgba(0,0,0,0.3)",
												}}
											/>
										) : (
											<div
												style={{
													width: "40px",
													height: "40px",
													borderRadius: "50%",
													background: getAvatarColor(
														u.name,
													),
													display: "flex",
													alignItems: "center",
													justifyContent: "center",
													color: "white",
													fontSize: "14px",
													fontWeight: "700",
													flexShrink: 0,
													boxShadow:
														"0 2px 8px rgba(0,0,0,0.3)",
												}}
											>
												{getInitials(u.name)}
											</div>
										)}
										<div style={{ flex: 1, minWidth: 0 }}>
											<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
												<p
													style={{
														color: isActive
															? "#818cf8"
															: "var(--text-primary)",
														fontWeight: "600",
														fontSize: "14px",
														margin: 0,
														whiteSpace: "nowrap",
														overflow: "hidden",
														textOverflow: "ellipsis",
													}}
												>
													{u.name}
												</p>
												{userNotifs > 0 && (
													<div style={{ background: '#ef4444', color: 'white', fontSize: '10px', borderRadius: '10px', padding: '2px 6px', fontWeight: 'bold' }}>
														{userNotifs}
													</div>
												)}
											</div>
											<p
												style={{
													color: "var(--text-muted)",
													fontSize: "12px",
													margin: "2px 0 0",
													whiteSpace: "nowrap",
													overflow: "hidden",
													textOverflow: "ellipsis",
												}}
											>
												{u.email}
											</p>
										</div>
									</div>
								)
							})
						)}
					</div>
				</aside>

				{/* Main chat area */}
				<main
					style={{
						flex: 1,
						background: "var(--bg-card)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "16px",
						display: "flex",
						flexDirection: "column",
						overflow: "hidden",
						boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
						minWidth: 0,
					}}
				>
					{activeChat ? (
						<>
							{/* Chat header */}
							<header
								style={{
									padding: "14px 20px",
									borderBottom:
										"1px solid var(--border-subtle)",
									display: "flex",
									alignItems: "center",
									gap: "12px",
									background: "rgba(26,26,38,0.8)",
									backdropFilter: "blur(8px)",
								}}
							>
								{/* Mobile back button */}
								<button
									onClick={() => setSidebarOpen(true)}
									style={{
										display: "none",
										background: "none",
										border: "none",
										color: "var(--text-secondary)",
										cursor: "pointer",
										padding: "4px",
									}}
									className="mobile-back"
								>
									<svg
										viewBox="0 0 20 20"
										fill="currentColor"
										style={{
											width: "20px",
											height: "20px",
										}}
									>
										<path
											fillRule="evenodd"
											d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
											clipRule="evenodd"
										/>
									</svg>
								</button>

								{activeChat.avatar ? (
									<img
										src={`http://localhost:8000${activeChat.avatar}`}
										alt={activeChat.name}
										style={{
											width: "38px",
											height: "38px",
											borderRadius: "50%",
											objectFit: "cover",
											flexShrink: 0,
											boxShadow:
												"0 2px 8px rgba(0,0,0,0.3)",
										}}
									/>
								) : (
									<div
										style={{
											width: "38px",
											height: "38px",
											borderRadius: "50%",
											background: getAvatarColor(
												activeChat.name,
											),
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											color: "white",
											fontSize: "13px",
											fontWeight: "700",
											flexShrink: 0,
											boxShadow:
												"0 2px 8px rgba(0,0,0,0.3)",
										}}
									>
										{getInitials(activeChat.name)}
									</div>
								)}

								<div style={{ flex: 1, minWidth: 0 }}>
									<h3
										style={{
											color: "var(--text-primary)",
											fontWeight: "700",
											fontSize: "15px",
											margin: 0,
											whiteSpace: "nowrap",
											overflow: "hidden",
											textOverflow: "ellipsis",
										}}
									>
										{activeChat.name}
									</h3>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "5px",
											marginTop: "2px",
										}}
									>
										<div
											style={{
												width: "6px",
												height: "6px",
												background: "#34d399",
												borderRadius: "50%",
												boxShadow:
													"0 0 6px rgba(52,211,153,0.7)",
											}}
										/>
										<span
											style={{
												color: "var(--green)",
												fontSize: "11px",
												fontWeight: "500",
											}}
										>
											Online
										</span>
									</div>
								</div>
							</header>

							{/* Messages */}
							<div
								style={{
									flex: 1,
									overflowY: "auto",
									padding: "20px",
									display: "flex",
									flexDirection: "column",
									gap: "8px",
									background:
										"linear-gradient(180deg, rgba(10,10,15,0.4) 0%, transparent 100%)",
								}}
							>
								{messages.length === 0 && (
									<div
										style={{
											flex: 1,
											display: "flex",
											flexDirection: "column",
											alignItems: "center",
											justifyContent: "center",
											color: "var(--text-muted)",
											gap: "10px",
											paddingBottom: "40px",
										}}
									>
										<div
											style={{
												width: "52px",
												height: "52px",
												background:
													"rgba(99,102,241,0.08)",
												border: "1px solid rgba(99,102,241,0.15)",
												borderRadius: "50%",
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											<svg
												viewBox="0 0 20 20"
												fill="#6366f1"
												style={{
													width: "24px",
													height: "24px",
													opacity: 0.6,
												}}
											>
												<path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
												<path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
											</svg>
										</div>
										<p
											style={{
												fontSize: "13px",
												margin: 0,
											}}
										>
											Inicie a conversa com{" "}
											<strong
												style={{
													color: "var(--text-secondary)",
												}}
											>
												{activeChat.name}
											</strong>
										</p>
									</div>
								)}

								{messages.map((msg, idx) => (
									<div
										key={idx}
										style={{
											display: "flex",
											justifyContent:
												msg.sender === "me"
													? "flex-end"
													: "flex-start",
										}}
									>
										<div
											style={{
												maxWidth: "68%",
												padding: "10px 14px",
												borderRadius:
													msg.sender === "me"
														? "18px 18px 4px 18px"
														: "18px 18px 18px 4px",
												fontSize: "14px",
												lineHeight: "1.5",
												background:
													msg.sender === "me"
														? "linear-gradient(135deg, #6366f1, #4f46e5)"
														: "var(--bg-hover)",
												color:
													msg.sender === "me"
														? "white"
														: "var(--text-primary)",
												border:
													msg.sender === "me"
														? "none"
														: "1px solid var(--border-subtle)",
												boxShadow:
													msg.sender === "me"
														? "0 2px 12px rgba(99,102,241,0.35)"
														: "0 1px 4px rgba(0,0,0,0.2)",
												wordBreak: "break-word",
											}}
										>
											{msg.text}
										</div>
									</div>
								))}
								<div ref={messagesEndRef} />
							</div>

							{/* Input area */}
							<div
								style={{
									padding: "12px 16px",
									borderTop: "1px solid var(--border-subtle)",
									background: "var(--bg-card)",
								}}
							>
								<div
									style={{
										display: "flex",
										gap: "10px",
										alignItems: "center",
										background: "rgba(255,255,255,0.04)",
										border: "1px solid var(--border)",
										borderRadius: "12px",
										padding: "6px 6px 6px 16px",
										transition:
											"border-color 0.2s, box-shadow 0.2s",
									}}
									onFocusCapture={(e) => {
										const wrapper = e.currentTarget
										wrapper.style.borderColor =
											"rgba(99,102,241,0.5)"
										wrapper.style.boxShadow =
											"0 0 0 3px rgba(99,102,241,0.1)"
									}}
									onBlurCapture={(e) => {
										const wrapper = e.currentTarget
										wrapper.style.borderColor =
											"var(--border)"
										wrapper.style.boxShadow = "none"
									}}
								>
									<input
										ref={inputRef}
										type="text"
										value={inputText}
										onChange={(e) =>
											setInputText(e.target.value)
										}
										onKeyDown={(e) =>
											e.key === "Enter" && sendMessage()
										}
										placeholder={`Mensagem para ${activeChat.name}...`}
										style={{
											flex: 1,
											background: "transparent",
											border: "none",
											outline: "none",
											color: "var(--text-primary)",
											fontSize: "14px",
											padding: "6px 0",
										}}
									/>
									<button
										onClick={sendMessage}
										disabled={!inputText.trim()}
										style={{
											background: inputText.trim()
												? "linear-gradient(135deg, #6366f1, #4f46e5)"
												: "rgba(99,102,241,0.2)",
											border: "none",
											borderRadius: "8px",
											width: "38px",
											height: "38px",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											cursor: inputText.trim()
												? "pointer"
												: "not-allowed",
											transition: "all 0.2s",
											flexShrink: 0,
											boxShadow: inputText.trim()
												? "0 2px 10px rgba(99,102,241,0.4)"
												: "none",
										}}
										onMouseEnter={(e) => {
											if (inputText.trim())
												e.currentTarget.style.transform =
													"scale(1.05)"
										}}
										onMouseLeave={(e) => {
											e.currentTarget.style.transform =
												"scale(1)"
										}}
									>
										<svg
											viewBox="0 0 20 20"
											fill="white"
											style={{
												width: "18px",
												height: "18px",
												transform:
													"rotate(90deg) translateX(1px)",
												opacity: inputText.trim()
													? 1
													: 0.4,
											}}
										>
											<path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
										</svg>
									</button>
								</div>
								<p
									style={{
										color: "var(--text-muted)",
										fontSize: "11px",
										textAlign: "center",
										margin: "8px 0 0",
									}}
								>
									Pressione Enter para enviar
								</p>
							</div>
						</>
					) : (
						/* Empty state */
						<div
							style={{
								flex: 1,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								justifyContent: "center",
								gap: "16px",
								padding: "40px",
							}}
						>
							<div
								style={{
									width: "72px",
									height: "72px",
									background: "rgba(99,102,241,0.08)",
									border: "1px solid rgba(99,102,241,0.15)",
									borderRadius: "20px",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									marginBottom: "4px",
								}}
							>
								<svg
									viewBox="0 0 20 20"
									fill="#6366f1"
									style={{
										width: "32px",
										height: "32px",
										opacity: 0.7,
									}}
								>
									<path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
									<path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
								</svg>
							</div>
							<div style={{ textAlign: "center" }}>
								<h3
									style={{
										color: "var(--text-primary)",
										fontWeight: "700",
										fontSize: "18px",
										margin: "0 0 8px",
									}}
								>
									Selecione uma conversa
								</h3>
								<p
									style={{
										color: "var(--text-muted)",
										fontSize: "14px",
										margin: 0,
										maxWidth: "280px",
									}}
								>
									Escolha um contato na barra lateral para
									iniciar uma conversa em tempo real.
								</p>
							</div>
						</div>
					)}
				</main>
			</div>

			<style>{`
				@keyframes spin { to { transform: rotate(360deg); } }
				@media (max-width: 640px) {
					.sidebar {
						position: fixed !important;
						left: 16px !important;
						top: 80px !important;
						bottom: 16px !important;
						z-index: 50 !important;
						width: 280px !important;
						transform: translateX(${sidebarOpen ? "0" : "-120%"}) !important;
						transition: transform 0.3s cubic-bezier(0.4,0,0.2,1) !important;
						border-radius: 16px !important;
					}
					.mobile-overlay {
						display: block !important;
						opacity: ${sidebarOpen ? "1" : "0"} !important;
						pointer-events: ${sidebarOpen ? "auto" : "none"} !important;
					}
					.mobile-back {
						display: flex !important;
					}
				}
			`}</style>
		</div>
	)
}
