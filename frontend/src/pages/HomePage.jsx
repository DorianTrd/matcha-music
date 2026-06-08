import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import NewsletterWidget from '../components/NewsletterWidget'
import './HomePage.css'

const HomePage = () => {
  return (
    <>
      <Helmet>
        <title>MATCHA — Guitariste & Chanteur | Savoie & Haute-Savoie</title>
        <meta name="description" content="MATCHA, guitariste et chanteur indépendant basé en Savoie. Concerts, cours de guitare, et musique live pour restaurants, EHPAD et événements." />
      </Helmet>

      {/* Hero */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="container hero__content">
          <p className="hero__label">Guitariste & Chanteur</p>
          <h1 className="hero__title">MATCHA</h1>
          <p className="hero__subtitle">
            Musique live authentique en Savoie & Haute-Savoie.<br />
            Concerts, créations originales, cours de guitare.
          </p>
          <div className="hero__actions">
            <Link to="/concerts" className="btn btn-primary">Voir les concerts</Link>
            <Link to="/cours-guitare" className="btn btn-outline">Cours de guitare</Link>
          </div>
        </div>
      </section>

      {/* Bio rapide */}
      <section className="section bio">
        <div className="container bio__inner">
          <div className="bio__text">
            <h2>Mathieu Chapignac</h2>
            <p>
              Musicien indépendant évoluant sous le nom de scène <strong>MATCHA</strong>, 
              Mathieu est guitariste et chanteur depuis plus de 10 ans. 
              Son univers mêle créations originales et reprises soigneusement choisies.
            </p>
            <p>
              Impliqué en Auvergne-Rhône-Alpes, il se produit en concert dans des restaurants, 
              des EHPAD, et lors d'événements privés. Plus de 30 dates programmées pour la tournée 
              <em> The Live Tour</em>.
            </p>
            <Link to="/contact" className="btn btn-outline" style={{ marginTop: '1rem' }}>
              Réserver une prestation
            </Link>
          </div>
          <div className="bio__socials">
            <h3>Retrouvez MATCHA sur</h3>
            <div className="bio__social-links">
              <a href="https://www.instagram.com/matcha" target="_blank" rel="noopener noreferrer" className="social-link">
                <span>Instagram</span>
              </a>
              <a href="https://www.youtube.com/@matcha" target="_blank" rel="noopener noreferrer" className="social-link">
                <span>YouTube</span>
              </a>
              <a href="https://open.spotify.com/artist/matcha" target="_blank" rel="noopener noreferrer" className="social-link">
                <span>Spotify</span>
              </a>
              <a href="https://www.tiktok.com/@matcha" target="_blank" rel="noopener noreferrer" className="social-link">
                <span>TikTok</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Concerts */}
      <section className="section cta-strip">
        <div className="container cta-strip__inner">
          <div>
            <h2>Prochains concerts</h2>
            <p>Retrouvez MATCHA en live près de chez vous</p>
          </div>
          <Link to="/concerts" className="btn btn-primary">Voir les dates</Link>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section">
        <div className="container">
          <NewsletterWidget />
        </div>
      </section>
    </>
  )
}

export default HomePage
