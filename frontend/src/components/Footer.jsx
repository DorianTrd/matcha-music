import { Link } from 'react-router-dom'
import './Footer.css'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="footer__logo">MATCHA</span>
          <p>Guitariste & Chanteur<br />Savoie & Haute-Savoie</p>
        </div>

        <div className="footer__links">
          <h4>Navigation</h4>
          <Link to="/concerts">Concerts</Link>
          <Link to="/cours-guitare">Cours de guitare</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="footer__socials">
          <h4>Réseaux sociaux</h4>
          <a href="https://www.instagram.com/matchaoff" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.youtube.com/@matchaofficiel" target="_blank" rel="noopener noreferrer">YouTube</a>
          <a href="https://open.spotify.com/intl-fr/artist/1MVUmUI5654HlEz9ja8J8m?fbclid=PAb21jcASTqUtleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAafqrgCsvZtBDccSbATyKO0K4aV2SoLTUTpjepQAvskxE0dfa12eUW-IXLccAw_aem_lp8cqawQyHyZoREXOR2gsw" target="_blank" rel="noopener noreferrer">Spotify</a>
          <a href="https://www.tiktok.com/@mat.tvv" target="_blank" rel="noopener noreferrer">TikTok</a>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} MATCHA — Mathieu Chapignac. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
