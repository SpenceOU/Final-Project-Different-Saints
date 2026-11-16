function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">Different Saints</p>
          <p className="footer-text">Everyone carries something. Wear the proof.</p>
        </div>
        <div>
          <p className="footer-heading">Contact</p>
          <a className="footer-link" href="mailto:support@differentsaints.com">support@differentsaints.com</a>
        </div>
      </div>
      <p className="footer-bottom">© {new Date().getFullYear()} Different Saints</p>
    </footer>
  );
}

export default Footer;
