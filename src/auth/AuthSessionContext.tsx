import { supabase } from "../supabaseClient"
import { Session } from "@supabase/supabase-js"
import { createContext, ReactNode, useState, useEffect, useContext } from "react"

type AuthSessionContextValue = {
	session: Session | null;
	loading: boolean;
}

const AuthSessionContext = createContext<AuthSessionContextValue>({} as AuthSessionContextValue)


type AuthSessionProviderProps = {
	children: ReactNode
}

export const AuthSessionProvider = ({children}: AuthSessionProviderProps) => {
	const [ session, setSession ] = useState<Session | null>(null)
	const [ loading, setLoading ] = useState(true);

	useEffect(() => {
		const auth = async () => {
			console.log('Checking for magic link session...');

			// If the URL contains a hash with access_token or type=magiclink, process it
			if (window.location.hash && (window.location.hash.includes('access_token') || window.location.hash.includes('type=magiclink'))) {
				console.log('Processing magic link hash...');
				const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
				if (error) {
					console.error('Error exchanging code for session:', error);
				} else {
					console.log('Session from magic link:', data.session);
					setSession(data.session);
					setLoading(false);
					// Remove the hash from the URL
					window.location.hash = '';
					return;
				}
			}

			// Otherwise, get the current session
			const { data, error } = await supabase.auth.getSession();
			if(data.session){
				console.log('Found existing session:', data.session);
				setSession(data.session)
				setLoading(false)
			} else {
				console.log('No existing session found:', error)
			}
		}
		auth()
		supabase.auth.onAuthStateChange((event, session) => {
			console.log('Auth state changed:', event, session);
			setSession(session)
			setLoading(false)
		})
	}, [])

	return (
		<AuthSessionContext.Provider value={{ session, loading }}>
			{children}
		</AuthSessionContext.Provider>
	)
}

export const useAuthSession = () => useContext(AuthSessionContext)
