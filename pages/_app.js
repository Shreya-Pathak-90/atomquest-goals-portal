import '../styles.css'
import Header from '../components/Header'

export default function App({ Component, pageProps }) {
  return (
    <div className="app-shell">
      <div className="container">
      <Header />
      <Component {...pageProps} />
      </div>
    </div>
  )
}
