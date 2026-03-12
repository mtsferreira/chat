import { AuthContext } from "@/context/AuthContext"
import ExitIcon from "@/icons/exit"
import { api } from "@/services/api"
import axios from "axios"
import { useRouter } from "next/router"
import { useContext, useState } from "react"

export default function Navbar() {
	const router = useRouter()
	const context = useContext(AuthContext)
	const user = context?.user

	// Estados do Modal
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [editName, setEditName] = useState("")
	const [editEmail, setEditEmail] = useState("")
	const [editPassword, setEditPassword] = useState("")
	const [editAvatar, setEditAvatar] = useState<File | null>(null)
	const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(
		null,
	)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState("")

	const openModal = () => {
		if (!user) return
		setEditName(user.name)
		setEditEmail(user.email)
		setEditPassword("")
		setEditAvatar(null)
		setEditAvatarPreview(
			user.avatar ? `http://localhost:8000${user.avatar}` : null,
		)
		setError("")
		setIsModalOpen(true)
	}

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault()
		setLoading(true)
		setError("")

		try {
			const formData = new FormData()
			if (editName && editName !== user?.name)
				formData.append("name", editName)
			if (editEmail && editEmail !== user?.email)
				formData.append("email", editEmail)
			if (editPassword) formData.append("password", editPassword)
			if (editAvatar) formData.append("avatar", editAvatar)

			const response = await api.patch(`/chat/user/${user?.id}/`, formData, {
				headers: { "Content-Type": "multipart/form-data" },
			})

			context?.setUser(response.data)
			setIsModalOpen(false)
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setError(err.response?.data?.error || "Erro ao atualizar dados")
			} else {
				setError("Erro inesperado")
			}
		} finally {
			setLoading(false)
		}
	}

	const handleLogout = async () => {
		if (!context) return
		await context.logout()
		router.push("/login")
	}

	const inputStyle: React.CSSProperties = {
		width: "100%",
		padding: "10px 12px",
		background: "rgba(255,255,255,0.04)",
		border: "1px solid rgba(99,102,241,0.2)",
		borderRadius: "8px",
		color: "var(--text-primary)",
		fontSize: "14px",
		outline: "none",
		marginTop: "4px",
	}

	return (
		<>
			<nav
				style={{
				background: "rgba(17,17,24,0.85)",
				backdropFilter: "blur(16px)",
				WebkitBackdropFilter: "blur(16px)",
				borderBottom: "1px solid rgba(99,102,241,0.12)",
				boxShadow: "0 1px 32px 0 rgba(0,0,0,0.4)",
			}}
			className="w-full flex items-center justify-between px-[10px] py-[5px] h-16 sticky top-0 z-50"
		>
			{/* Logo */}
			<div className="flex items-center gap-3">
				<div
					style={{
						background:
							"linear-gradient(135deg, #6366f1 0%, #818cf8 100%)",
						boxShadow: "0 0 16px rgba(99,102,241,0.5)",
					}}
					className="w-8 h-8 rounded-lg flex items-center justify-center"
				>
					<svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
						<path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
						<path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
					</svg>
				</div>
				<span
					style={{
						background:
							"linear-gradient(90deg, #f0f0ff 0%, #818cf8 100%)",
						WebkitBackgroundClip: "text",
						WebkitTextFillColor: "transparent",
						backgroundClip: "text",
					}}
					className="text-lg font-bold tracking-tight"
				>
					LiveChat
				</span>
			</div>

			{/* User Info */}
			{user ? (
				<div className="flex items-center gap-3">
					<div
						className="flex items-center gap-3 cursor-pointer p-1.5 px-2 rounded-xl border border-transparent hover:bg-indigo-500/10 hover:border-indigo-500/20 hover:shadow-[0_0_12px_rgba(99,102,241,0.15)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
						onClick={openModal}
						title="Editar Perfil"
					>
						<div className="flex flex-col text-white text-sm font-bold flex-shrink-0 mr-[4px] justify-end">
							<p
								style={{ color: "var(--text-primary)" }}
								className="text-sm font-semibold leading-none !m-[0px] !ml-[auto]"
							>
								{user.name}
							</p>
							<p
								style={{ color: "var(--text-muted)" }}
								className="text-xs m-[0px]"
							>
								{user.email}
							</p>
						</div>

						{/* Avatar */}
						{user.avatar ? (
							<img
								src={`http://localhost:8000${user.avatar}`}
								alt={user.name}
								style={{
									width: "36px",
									height: "36px",
									borderRadius: "50%",
									objectFit: "cover",
									border: "2px solid rgba(99,102,241,0.5)",
									flexShrink: 0,
								}}
							/>
						) : (
							<div
								style={{
									width: "36px",
									height: "36px",
									borderRadius: "50%",
									background:
										"linear-gradient(135deg,#6366f1,#818cf8)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									color: "white",
									fontSize: "13px",
									fontWeight: "700",
									flexShrink: 0,
									border: "2px solid rgba(99,102,241,0.4)",
									boxShadow: "0 2px 8px rgba(99,102,241,0.3)",
								}}
							>
								{user.name[0].toUpperCase()}
							</div>
						)}
					</div>

					<button
						onClick={handleLogout}
						className="flex flex-shrink-0 items-center justify-center border-[0px] p-2.5 ml-1 bg-transparent hover:bg-indigo-500/20 text-indigo-500 rounded-xl transition-all hover:scale-105"
						title="Sair"
					>
						<ExitIcon />
					</button>
				</div>
			) : (
				<span
					style={{ color: "var(--text-muted)" }}
					className="text-sm"
				>
					Não autenticado
				</span>
			)}
		</nav>

			{/* Modal de Edição de Perfil */}
			{isModalOpen && (
				<div
					onClick={() => setIsModalOpen(false)}
					style={{
						position: "fixed",
						inset: 0,
						background: "rgba(0,0,0,0.6)",
						backdropFilter: "blur(4px)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						zIndex: 9999,
					}}
				>
					<div
						onClick={(e) => e.stopPropagation()}
						style={{
							background: "rgba(22,22,31,0.95)",
							border: "1px solid rgba(99,102,241,0.2)",
							borderRadius: "16px",
							padding: "24px",
							width: "100%",
							maxWidth: "400px",
							boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
						}}
					>
						<h2
							style={{
								color: "white",
								margin: "0 0 16px",
								fontSize: "18px",
							}}
						>
							Editar Perfil
						</h2>

						<form
							onSubmit={handleSave}
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "12px",
							}}
						>
							{/* Foto */}
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "12px",
									marginBottom: "8px",
								}}
							>
								{editAvatarPreview ? (
									<img
										src={editAvatarPreview}
										alt="Preview"
										style={{
											width: "50px",
											height: "50px",
											borderRadius: "50%",
											objectFit: "cover",
											border: "2px solid #6366f1",
										}}
									/>
								) : (
									<div
										style={{
											width: "50px",
											height: "50px",
											borderRadius: "50%",
											background: "#6366f1",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											color: "white",
											fontSize: "18px",
											fontWeight: "bold",
										}}
									>
										{editName.charAt(0).toUpperCase()}
									</div>
								)}
								<label
									style={{
										fontSize: "13px",
										color: "#818cf8",
										cursor: "pointer",
										fontWeight: "600",
									}}
								>
									Trocar foto
									<input
										type="file"
										accept="image/*"
										style={{ display: "none" }}
										onChange={(e) => {
											const file =
												e.target.files?.[0] || null
											setEditAvatar(file)
											setEditAvatarPreview(
												file
													? URL.createObjectURL(file)
													: null,
											)
										}}
									/>
								</label>
							</div>

							<div>
								<label
									style={{
										color: "var(--text-secondary)",
										fontSize: "12px",
									}}
								>
									Nome
								</label>
								<input
									type="text"
									value={editName}
									onChange={(e) =>
										setEditName(e.target.value)
									}
									required
									style={inputStyle}
								/>
							</div>

							<div>
								<label
									style={{
										color: "var(--text-secondary)",
										fontSize: "12px",
									}}
								>
									Email
								</label>
								<input
									type="email"
									value={editEmail}
									onChange={(e) =>
										setEditEmail(e.target.value)
									}
									required
									style={inputStyle}
								/>
							</div>

							<div>
								<label
									style={{
										color: "var(--text-secondary)",
										fontSize: "12px",
									}}
								>
									Nova Senha (opcional)
								</label>
								<input
									type="password"
									value={editPassword}
									onChange={(e) =>
										setEditPassword(e.target.value)
									}
									placeholder="Deixe em branco para manter"
									style={inputStyle}
								/>
							</div>

							{error && (
								<div
									style={{
										padding: "8px 12px",
										background: "rgba(248,113,113,0.1)",
										color: "#f87171",
										borderRadius: "8px",
										fontSize: "12px",
									}}
								>
									{error}
								</div>
							)}

							<div
								style={{
									display: "flex",
									justifyContent: "flex-end",
									gap: "8px",
									marginTop: "12px",
								}}
							>
								<button
									type="button"
									onClick={() => setIsModalOpen(false)}
									style={{
										padding: "8px 16px",
										background: "transparent",
										border: "1px solid var(--border)",
										color: "var(--text-primary)",
										borderRadius: "8px",
										cursor: "pointer",
									}}
								>
									Cancelar
								</button>
								<button
									type="submit"
									disabled={loading}
									style={{
										padding: "8px 16px",
										background: "#6366f1",
										border: "none",
										color: "white",
										borderRadius: "8px",
										cursor: loading
											? "not-allowed"
											: "pointer",
									}}
								>
									{loading ? "Salvando..." : "Salvar"}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</>
	)
}
