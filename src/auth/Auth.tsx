import { useState, FormEvent, useEffect } from "react"
import { useAuthSession } from "./AuthSessionContext"
import { Navigate, useNavigate } from "react-router-dom"
import styles from "../utils.module.css"
import { supabase } from "../supabaseClient"

export const Auth = () => {
	const [loading, setLoading] = useState(false)
	const [email, setEmail] = useState("")
	const { session } = useAuthSession()
	const navigate = useNavigate()

	useEffect(() => {
		// Check if we're coming back from a magic link
		const handleMagicLink = async () => {
			const { data: { session: magicLinkSession } } = await supabase.auth.getSession()
			if (magicLinkSession) {
				console.log('Magic link session detected, redirecting to home...');
				navigate('/')
			}
		}
		handleMagicLink()
	}, [navigate])

	const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()

		try {
			setLoading(true)
			console.log('Sending magic link to:', email);
			const { error } = await supabase.auth.signInWithOtp({ 
				email,
				options: {
					emailRedirectTo: 'http://localhost:5173'
				}
			})
			if(error) {
				console.error('Magic link error:', error);
				throw error;
			}
			console.log('Magic link sent successfully');
			alert("Check your email for the login link!")
		} catch (error){
			console.error('Error in handleLogin:', error);
			alert(error)
		} finally {
			setLoading(false)
		}
	}

	const handleSignOut = async () => {
		try {
			await supabase.auth.signOut()
			navigate('/auth')
		} catch (error) {
			console.error('Error signing out:', error)
		}
	}

	if(session){
		return <Navigate to="/" />
	}

	return (
		<div className={styles.centeredFlex}>
			<div>
				<h1>ZTM Notes App</h1>
				<p>Sign in via magic link with your email below</p>
				{loading ? ("Sending magic link...") : (
					<form onSubmit={handleLogin}>
						<label htmlFor="email">Email: </label>
						<input
							type="email"
							id="email"
							value={email}
							onChange={e => setEmail(e.target.value)}
							placeholder="Your email"
						/>
						<button>
							Send magic link
						</button>
					</form>
				)}
				<button onClick={handleSignOut} style={{ marginTop: '1rem' }}>
					Sign Out
				</button>
			</div>
		</div>
	)
}
