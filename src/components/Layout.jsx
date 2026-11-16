import Header from './Header';
import Footer from './Footer';

// Wraps every page with the same header and footer (composition with children)
function Layout({ children }) {
  return (
    <div className="app">
      <Header />
      <main className="main">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
