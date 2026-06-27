import Seo from '../components/Seo'
import './PrivacyPage.css'

const PrivacyPage = () => {
  return (
    <>
      <Seo
        title="Politique de confidentialité — MATCHA"
        description="Politique de confidentialité et protection des données personnelles du site MATCHA."
        noindex
      />

      <section className="section privacy">
        <div className="container privacy__content">

          <h1 className="privacy__title">Politique de confidentialité</h1>
          <p className="privacy__updated">Dernière mise à jour : juin 2026</p>

          <div className="privacy__section">
            <h2>1. Responsable du traitement</h2>
            <p>
              Le site <strong>matcha-music.vercel.app</strong> est édité par <strong>MATCHA</strong>, musicien
              guitariste et chanteur basé en Savoie et Haute-Savoie.
            </p>
            <p>
              Pour toute question relative à vos données personnelles, vous pouvez nous contacter via
              le <a href="/contact">formulaire de contact</a> du site.
            </p>
          </div>

          <div className="privacy__section">
            <h2>2. Données collectées</h2>
            <p>Nous collectons les données personnelles suivantes :</p>
            <ul>
              <li>
                <strong>Formulaire de contact :</strong> prénom, nom (optionnel), adresse e-mail,
                numéro de téléphone (optionnel), objet et contenu de votre message.
              </li>
              <li>
                <strong>Newsletter :</strong> adresse e-mail uniquement.
              </li>
            </ul>
            <p>Aucune donnée sensible (au sens de l&apos;article 9 du RGPD) n&apos;est collectée.</p>
          </div>

          <div className="privacy__section">
            <h2>3. Finalités et base légale</h2>
            <table className="privacy__table">
              <thead>
                <tr>
                  <th>Finalité</th>
                  <th>Base légale</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Répondre à vos demandes de contact</td>
                  <td>Intérêt légitime (art. 6.1.f RGPD)</td>
                </tr>
                <tr>
                  <td>Envoi de la newsletter</td>
                  <td>Consentement (art. 6.1.a RGPD)</td>
                </tr>
                <tr>
                  <td>Gestion des demandes de prestation ou de cours</td>
                  <td>Exécution d&apos;un contrat (art. 6.1.b RGPD)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="privacy__section">
            <h2>4. Durée de conservation</h2>
            <ul>
              <li>Messages de contact : <strong>3 ans</strong> à compter de la dernière interaction.</li>
              <li>Données newsletter : jusqu&apos;à votre désinscription ou <strong>3 ans</strong> sans activité.</li>
            </ul>
          </div>

          <div className="privacy__section">
            <h2>5. Destinataires des données</h2>
            <p>
              Vos données sont exclusivement utilisées par MATCHA. Elles ne sont ni vendues, ni
              louées, ni transmises à des tiers à des fins commerciales.
            </p>
            <p>
              Elles peuvent être hébergées sur des serveurs situés dans l&apos;Union européenne dans le
              cadre de l&apos;infrastructure technique du site.
            </p>
          </div>

          <div className="privacy__section">
            <h2>6. Cookies</h2>
            <p>
              Ce site n&apos;utilise pas de cookies de traçage ou publicitaires. Des cookies techniques
              strictement nécessaires au bon fonctionnement du site peuvent être déposés (ex :
              maintien de session). Ils ne requièrent pas votre consentement.
            </p>
          </div>

          <div className="privacy__section">
            <h2>7. Vos droits</h2>
            <p>Conformément au RGPD, vous disposez des droits suivants sur vos données :</p>
            <ul>
              <li><strong>Droit d&apos;accès</strong> — obtenir une copie des données vous concernant.</li>
              <li><strong>Droit de rectification</strong> — corriger des données inexactes.</li>
              <li><strong>Droit à l&apos;effacement</strong> — demander la suppression de vos données.</li>
              <li><strong>Droit à la portabilité</strong> — recevoir vos données dans un format structuré.</li>
              <li><strong>Droit d&apos;opposition</strong> — vous opposer à un traitement basé sur l&apos;intérêt légitime.</li>
              <li><strong>Droit de retrait du consentement</strong> — pour la newsletter, à tout moment via le lien de désinscription.</li>
            </ul>
            <p>
              Pour exercer vos droits, contactez-nous via le{' '}
              <a href="/contact">formulaire de contact</a>. Nous répondrons dans un délai d&apos;un mois.
            </p>
            <p>
              Vous pouvez également introduire une réclamation auprès de la{' '}
              <strong>CNIL</strong> (Commission Nationale de l&apos;Informatique et des Libertés) à
              l&apos;adresse <strong>www.cnil.fr</strong>.
            </p>
          </div>

          <div className="privacy__section">
            <h2>8. Modifications</h2>
            <p>
              Cette politique peut être mise à jour à tout moment. La date de dernière modification
              est indiquée en haut de cette page.
            </p>
          </div>

        </div>
      </section>
    </>
  )
}

export default PrivacyPage
