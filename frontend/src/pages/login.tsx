import { useState, useContext } from "react"
import { useRouter } from "next/router"
import axios from "axios"
import { AuthContext } from "@/context/AuthContext"
import { api } from "@/services/api"

export default function Login() {
	const router = useRouter()
	const context = useContext(AuthContext)
	if (!context) return null
	const { setUser } = context

	// Controla qual "tela" está visível: "login" ou "register"
	const [mode, setMode] = useState<"login" | "register">("login")

	// --- Estados do Login ---
	const [email, setEmail] = useState("")
	const [password, setPassword] = useState("")
	const [error, setError] = useState("")
	const [loading, setLoading] = useState(false)
	const [showPass, setShowPass] = useState(false)

	// --- Estados do Registro ---
	const [regName, setRegName] = useState("")
	const [regEmail, setRegEmail] = useState("")
	const [regPassword, setRegPassword] = useState("")
	const [regConfirm, setRegConfirm] = useState("")
	const [regAvatar, setRegAvatar] = useState<File | null>(null)
	const [regAvatarPreview, setRegAvatarPreview] = useState<string | null>(
		null,
	)
	const [regError, setRegError] = useState("")
	const [regLoading, setRegLoading] = useState(false)
	const [regSuccess, setRegSuccess] = useState(false)
	const [showRegPass, setShowRegPass] = useState(false)
	const [showRegConfirm, setShowRegConfirm] = useState(false)

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault()
		setError("")
		setLoading(true)

		try {
			// Faz o login (back seta os cookies access e refresh)
			await api.post("/chat/user/login/", { email, password })

			// Busca os dados do usuário após o login (cookies já estão setados)
			const response = await api.get("/chat/user/", {
				params: { email, password },
			})

			setUser(response.data)
			// Salva apenas dados não sensíveis no localStorage
			localStorage.setItem("user", JSON.stringify(response.data))

			router.push("/chat")
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setError(
					err.response?.data?.error ||
						err.response?.data?.detail ||
						"Email ou senha inválidos",
				)
			} else {
				setError("Erro inesperado")
			}
		} finally {
			setLoading(false)
		}
	}

	const handleRegister = async (e: React.FormEvent) => {
		e.preventDefault()
		setRegError("")

		if (regPassword !== regConfirm) {
			setRegError("As senhas não coincidem")
			return
		}

		setRegLoading(true)

		try {
			const formData = new FormData()
			formData.append("name", regName)
			formData.append("email", regEmail)
			formData.append("password", regPassword)
			if (regAvatar) {
				formData.append("avatar", regAvatar)
			}

			await axios.post("http://localhost:8000/chat/user/", formData, {
				headers: { "Content-Type": "multipart/form-data" },
			})

			setRegSuccess(true)
			setTimeout(() => {
				// Volta para o login e pré-preenche o email
				setEmail(regEmail)
				setPassword("")
				setMode("login")
				setRegSuccess(false)
				setRegName("")
				setRegEmail("")
				setRegPassword("")
				setRegConfirm("")
				setRegAvatar(null)
				setRegAvatarPreview(null)
			}, 1500)
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setRegError(
					err.response?.data?.error ||
						err.response?.data?.email?.[0] ||
						"Erro ao criar conta",
				)
			} else {
				setRegError("Erro inesperado")
			}
		} finally {
			setRegLoading(false)
		}
	}

	const inputStyle: React.CSSProperties = {
		width: "100%",
		padding: "12px 14px",
		background: "rgba(255,255,255,0.04)",
		border: "1px solid rgba(99,102,241,0.2)",
		borderRadius: "10px",
		color: "var(--text-primary)",
		fontSize: "14px",
		outline: "none",
		transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
		boxSizing: "border-box",
	}

	const inputWithIconStyle: React.CSSProperties = {
		...inputStyle,
		padding: "12px 44px 12px 14px",
	}

	const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
		e.target.style.borderColor = "rgba(99,102,241,0.7)"
		e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"
		e.target.style.background = "rgba(255,255,255,0.06)"
	}

	const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
		e.target.style.borderColor = "rgba(99,102,241,0.2)"
		e.target.style.boxShadow = "none"
		e.target.style.background = "rgba(255,255,255,0.04)"
	}

	const eyeButton = (show: boolean, toggle: () => void) => (
		<button
			type="button"
			onClick={toggle}
			style={{
				position: "absolute",
				right: "12px",
				top: "50%",
				transform: "translateY(-50%)",
				background: "none",
				border: "none",
				cursor: "pointer",
				color: "var(--text-muted)",
				padding: "4px",
				display: "flex",
				alignItems: "center",
			}}
		>
			{show ? (
				<svg
					viewBox="0 0 20 20"
					fill="currentColor"
					style={{ width: "18px", height: "18px" }}
				>
					<path d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" />
					<path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
				</svg>
			) : (
				<svg
					viewBox="0 0 20 20"
					fill="currentColor"
					style={{ width: "18px", height: "18px" }}
				>
					<path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
					<path
						fillRule="evenodd"
						d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
						clipRule="evenodd"
					/>
				</svg>
			)}
		</button>
	)

	const labelStyle: React.CSSProperties = {
		display: "block",
		fontSize: "13px",
		fontWeight: "500",
		color: "var(--text-secondary)",
		marginBottom: "8px",
		letterSpacing: "0.01em",
	}

	const errorBox = (msg: string) => (
		<div
			style={{
				padding: "12px 14px",
				background: "rgba(248,113,113,0.1)",
				border: "1px solid rgba(248,113,113,0.2)",
				borderRadius: "10px",
				color: "#f87171",
				fontSize: "13px",
				display: "flex",
				alignItems: "center",
				gap: "8px",
			}}
		>
			<svg
				viewBox="0 0 20 20"
				fill="currentColor"
				style={{ width: "16px", height: "16px", flexShrink: 0 }}
			>
				<path
					fillRule="evenodd"
					d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
					clipRule="evenodd"
				/>
			</svg>
			{msg}
		</div>
	)

	return (
		<div
			style={{ background: "var(--bg-primary)", minHeight: "100vh" }}
			className="flex items-center justify-center relative overflow-hidden"
		>
			{/* Background decorative orbs */}
			<div
				style={{
					position: "absolute",
					width: "600px",
					height: "600px",
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
					top: "-150px",
					left: "-150px",
					pointerEvents: "none",
				}}
			/>
			<div
				style={{
					position: "absolute",
					width: "500px",
					height: "500px",
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(129,140,248,0.1) 0%, transparent 70%)",
					bottom: "-100px",
					right: "-100px",
					pointerEvents: "none",
				}}
			/>

			<div
				style={{
					background: "rgba(22,22,31,0.75)",
					backdropFilter: "blur(24px)",
					WebkitBackdropFilter: "blur(24px)",
					border: "1px solid rgba(99,102,241,0.15)",
					boxShadow:
						"0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.02) inset",
					width: "100%",
					maxWidth: "420px",
					borderRadius: "20px",
					padding: "40px 36px",
					position: "relative",
					zIndex: 1,
					margin: "16px",
				}}
			>
				{/* Header */}
				<div style={{ marginBottom: "32px", textAlign: "center" }}>
					<div
						style={{
							width: "52px",
							height: "52px",
							margin: "0 auto 20px",
							background:
								"linear-gradient(135deg, #6366f1, #818cf8)",
							borderRadius: "14px",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							boxShadow: "0 8px 24px rgba(99,102,241,0.4)",
						}}
					>
						<svg
							viewBox="0 0 20 20"
							fill="white"
							style={{ width: "24px", height: "24px" }}
						>
							<path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
							<path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
						</svg>
					</div>

					<h1
						style={{
							color: "var(--text-primary)",
							fontSize: "24px",
							fontWeight: "700",
							letterSpacing: "-0.5px",
							margin: "0 0 8px",
						}}
					>
						{mode === "login"
							? "Bem-vindo de volta"
							: "Criar conta"}
					</h1>
					<p
						style={{
							color: "var(--text-muted)",
							fontSize: "14px",
							margin: 0,
						}}
					>
						{mode === "login"
							? "Entre na sua conta para continuar"
							: "Preencha os dados para se registrar"}
					</p>
				</div>

				{/* ===== FORM LOGIN ===== */}
				{mode === "login" && (
					<form
						onSubmit={handleLogin}
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "18px",
						}}
					>
						{/* Email */}
						<div>
							<label style={labelStyle}>Email</label>
							<input
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
								placeholder="seu@email.com"
								style={inputStyle}
								onFocus={handleInputFocus}
								onBlur={handleInputBlur}
							/>
						</div>

						{/* Senha */}
						<div>
							<label style={labelStyle}>Senha</label>
							<div style={{ position: "relative" }}>
								<input
									type={showPass ? "text" : "password"}
									value={password}
									onChange={(e) =>
										setPassword(e.target.value)
									}
									required
									placeholder="••••••••"
									style={inputWithIconStyle}
									onFocus={handleInputFocus}
									onBlur={handleInputBlur}
								/>
								{eyeButton(showPass, () =>
									setShowPass(!showPass),
								)}
							</div>
						</div>

						{/* Erro */}
						{error && errorBox(error)}

						{/* Botão Entrar */}
						<button
							type="submit"
							disabled={loading}
							style={{
								width: "100%",
								padding: "13px",
								background: loading
									? "rgba(99,102,241,0.4)"
									: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
								border: "none",
								borderRadius: "10px",
								color: "white",
								fontSize: "15px",
								fontWeight: "600",
								cursor: loading ? "not-allowed" : "pointer",
								marginTop: "4px",
								transition: "all 0.2s",
								boxShadow: loading
									? "none"
									: "0 4px 20px rgba(99,102,241,0.4)",
								letterSpacing: "0.01em",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: "8px",
							}}
							onMouseEnter={(e) => {
								if (!loading) {
									e.currentTarget.style.transform =
										"translateY(-1px)"
									e.currentTarget.style.boxShadow =
										"0 6px 24px rgba(99,102,241,0.55)"
								}
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.transform =
									"translateY(0)"
								e.currentTarget.style.boxShadow = loading
									? "none"
									: "0 4px 20px rgba(99,102,241,0.4)"
							}}
						>
							{loading ? (
								<>
									<svg
										style={{
											width: "18px",
											height: "18px",
											animation:
												"spin 1s linear infinite",
										}}
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth={2.5}
									>
										<path
											strokeLinecap="round"
											d="M12 3C7.03 3 3 7.03 3 12"
										/>
									</svg>
									Entrando...
								</>
							) : (
								"Entrar na conta"
							)}
						</button>

						{/* Link criar conta */}
						<p
							style={{
								textAlign: "center",
								margin: 0,
								fontSize: "13px",
								color: "var(--text-muted)",
							}}
						>
							Não tem uma conta?{" "}
							<button
								type="button"
								onClick={() => {
									setError("")
									setMode("register")
								}}
								style={{
									background: "none",
									border: "none",
									color: "#818cf8",
									cursor: "pointer",
									fontSize: "13px",
									fontWeight: "600",
									padding: 0,
									transition: "color 0.2s",
								}}
								onMouseEnter={(e) =>
									(e.currentTarget.style.color = "#a5b4fc")
								}
								onMouseLeave={(e) =>
									(e.currentTarget.style.color = "#818cf8")
								}
							>
								Criar conta
							</button>
						</p>
					</form>
				)}

				{/* ===== FORM REGISTRO ===== */}
				{mode === "register" && (
					<form
						onSubmit={handleRegister}
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "16px",
						}}
					>
						{/* Sucesso */}
						{regSuccess && (
							<div
								style={{
									padding: "12px 14px",
									background: "rgba(52,211,153,0.1)",
									border: "1px solid rgba(52,211,153,0.25)",
									borderRadius: "10px",
									color: "#34d399",
									fontSize: "13px",
									display: "flex",
									alignItems: "center",
									gap: "8px",
								}}
							>
								<svg
									viewBox="0 0 20 20"
									fill="currentColor"
									style={{
										width: "16px",
										height: "16px",
										flexShrink: 0,
									}}
								>
									<path
										fillRule="evenodd"
										d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
										clipRule="evenodd"
									/>
								</svg>
								Conta criada! Redirecionando para o login...
							</div>
						)}

						{/* Avatar Upload */}
						<div>
							<label style={labelStyle}>
								Foto de perfil{" "}
								<span
									style={{
										color: "var(--text-muted)",
										fontWeight: 400,
									}}
								>
									(opcional)
								</span>
							</label>
							<label
								style={{
									display: "flex",
									alignItems: "center",
									gap: "14px",
									cursor: "pointer",
									padding: "10px 14px",
									background: "rgba(255,255,255,0.04)",
									border: "1px dashed rgba(99,102,241,0.35)",
									borderRadius: "10px",
									transition:
										"border-color 0.2s, background 0.2s",
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.borderColor =
										"rgba(99,102,241,0.7)"
									e.currentTarget.style.background =
										"rgba(255,255,255,0.06)"
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.borderColor =
										"rgba(99,102,241,0.35)"
									e.currentTarget.style.background =
										"rgba(255,255,255,0.04)"
								}}
							>
								<input
									type="file"
									accept="image/*"
									style={{ display: "none" }}
									onChange={(e) => {
										const file = e.target.files?.[0] ?? null
										setRegAvatar(file)
										setRegAvatarPreview(
											file
												? URL.createObjectURL(file)
												: null,
										)
									}}
								/>
								{/* Preview ou ícone */}
								{regAvatarPreview ? (
									<img
										src={regAvatarPreview}
										alt="preview"
										style={{
											width: "44px",
											height: "44px",
											borderRadius: "50%",
											objectFit: "cover",
											border: "2px solid rgba(99,102,241,0.5)",
											flexShrink: 0,
										}}
									/>
								) : (
									<div
										style={{
											width: "44px",
											height: "44px",
											borderRadius: "50%",
											background: "rgba(99,102,241,0.1)",
											border: "2px solid rgba(99,102,241,0.2)",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											flexShrink: 0,
										}}
									>
										<svg
											viewBox="0 0 20 20"
											fill="#6366f1"
											style={{
												width: "20px",
												height: "20px",
												opacity: 0.7,
											}}
										>
											<path
												fillRule="evenodd"
												d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
												clipRule="evenodd"
											/>
										</svg>
									</div>
								)}
								<div>
									<p
										style={{
											color: "var(--text-secondary)",
											fontSize: "13px",
											fontWeight: "500",
											margin: 0,
										}}
									>
										{regAvatar
											? regAvatar.name
											: "Clique para escolher uma foto"}
									</p>
									<p
										style={{
											color: "var(--text-muted)",
											fontSize: "11px",
											margin: "2px 0 0",
										}}
									>
										{regAvatar
											? "Clique para trocar"
											: "PNG, JPG, WEBP – opcional"}
									</p>
								</div>
							</label>
						</div>

						{/* Nome */}
						<div>
							<label style={labelStyle}>Nome</label>
							<input
								type="text"
								value={regName}
								onChange={(e) => setRegName(e.target.value)}
								required
								placeholder="Seu nome"
								style={inputStyle}
								onFocus={handleInputFocus}
								onBlur={handleInputBlur}
							/>
						</div>

						{/* Email */}
						<div>
							<label style={labelStyle}>Email</label>
							<input
								type="email"
								value={regEmail}
								onChange={(e) => setRegEmail(e.target.value)}
								required
								placeholder="seu@email.com"
								style={inputStyle}
								onFocus={handleInputFocus}
								onBlur={handleInputBlur}
							/>
						</div>

						{/* Senha */}
						<div>
							<label style={labelStyle}>Senha</label>
							<div style={{ position: "relative" }}>
								<input
									type={showRegPass ? "text" : "password"}
									value={regPassword}
									onChange={(e) =>
										setRegPassword(e.target.value)
									}
									required
									placeholder="••••••••"
									style={inputWithIconStyle}
									onFocus={handleInputFocus}
									onBlur={handleInputBlur}
								/>
								{eyeButton(showRegPass, () =>
									setShowRegPass(!showRegPass),
								)}
							</div>
						</div>

						{/* Confirmar Senha */}
						<div>
							<label style={labelStyle}>Confirmar senha</label>
							<div style={{ position: "relative" }}>
								<input
									type={showRegConfirm ? "text" : "password"}
									value={regConfirm}
									onChange={(e) =>
										setRegConfirm(e.target.value)
									}
									required
									placeholder="••••••••"
									style={inputWithIconStyle}
									onFocus={handleInputFocus}
									onBlur={handleInputBlur}
								/>
								{eyeButton(showRegConfirm, () =>
									setShowRegConfirm(!showRegConfirm),
								)}
							</div>
						</div>

						{/* Erro */}
						{regError && errorBox(regError)}

						{/* Botão Criar */}
						<button
							type="submit"
							disabled={regLoading || regSuccess}
							style={{
								width: "100%",
								padding: "13px",
								background:
									regLoading || regSuccess
										? "rgba(99,102,241,0.4)"
										: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
								border: "none",
								borderRadius: "10px",
								color: "white",
								fontSize: "15px",
								fontWeight: "600",
								cursor:
									regLoading || regSuccess
										? "not-allowed"
										: "pointer",
								marginTop: "4px",
								transition: "all 0.2s",
								boxShadow:
									regLoading || regSuccess
										? "none"
										: "0 4px 20px rgba(99,102,241,0.4)",
								letterSpacing: "0.01em",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: "8px",
							}}
							onMouseEnter={(e) => {
								if (!regLoading && !regSuccess) {
									e.currentTarget.style.transform =
										"translateY(-1px)"
									e.currentTarget.style.boxShadow =
										"0 6px 24px rgba(99,102,241,0.55)"
								}
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.transform =
									"translateY(0)"
								e.currentTarget.style.boxShadow =
									regLoading || regSuccess
										? "none"
										: "0 4px 20px rgba(99,102,241,0.4)"
							}}
						>
							{regLoading ? (
								<>
									<svg
										style={{
											width: "18px",
											height: "18px",
											animation:
												"spin 1s linear infinite",
										}}
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth={2.5}
									>
										<path
											strokeLinecap="round"
											d="M12 3C7.03 3 3 7.03 3 12"
										/>
									</svg>
									Criando conta...
								</>
							) : (
								"Criar conta"
							)}
						</button>

						{/* Link voltar ao login */}
						<p
							style={{
								textAlign: "center",
								margin: 0,
								fontSize: "13px",
								color: "var(--text-muted)",
							}}
						>
							Já tem uma conta?{" "}
							<button
								type="button"
								onClick={() => {
									setRegError("")
									setMode("login")
								}}
								style={{
									background: "none",
									border: "none",
									color: "#818cf8",
									cursor: "pointer",
									fontSize: "13px",
									fontWeight: "600",
									padding: 0,
									transition: "color 0.2s",
								}}
								onMouseEnter={(e) =>
									(e.currentTarget.style.color = "#a5b4fc")
								}
								onMouseLeave={(e) =>
									(e.currentTarget.style.color = "#818cf8")
								}
							>
								Entrar
							</button>
						</p>
					</form>
				)}
			</div>

			<style>{`
				@keyframes spin {
					from { transform: rotate(0deg); }
					to { transform: rotate(360deg); }
				}
			`}</style>
		</div>
	)
}
