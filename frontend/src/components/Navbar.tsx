import { useContext } from "react"
import { AuthContext } from "@/context/AuthContext"
import { useRouter } from "next/router"
import ExitIcon from "@/icons/exit"

export default function Navbar() {
	const router = useRouter()

	const { user } = useContext<any>(AuthContext)

	return (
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
							src={`http://127.0.0.1:8000${user.avatar}`}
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

					<button
						onClick={() => router.push("/")}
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
	)
}
