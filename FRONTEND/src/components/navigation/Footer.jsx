
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-card text-card-foreground pt-12 pb-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold">
              <span className="text-eatsy-primary">Eatsy</span>
              <span className="text-eatsy-accent">.</span>
            </h3>
            <p className="text-muted-foreground">
              Your favorite food ordering platform. Bringing the best restaurants and dishes right to your doorstep.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-eatsy-primary transition-colors" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" className="hover:text-eatsy-primary transition-colors" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="hover:text-eatsy-primary transition-colors" aria-label="Twitter">
                <Twitter size={20} />
              </a>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Quick Links</h4>
            <div className="space-y-2">
              <Link to="/" className="block hover:text-eatsy-primary transition-colors">Home</Link>
              <Link to="/blog" className="block hover:text-eatsy-primary transition-colors">Blog</Link>
              <Link to="/contact" className="block hover:text-eatsy-primary transition-colors">Contact</Link>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Categories</h4>
            <div className="space-y-2">
              <Link to="/" className="block hover:text-eatsy-primary transition-colors">Italian</Link>
              <Link to="/" className="block hover:text-eatsy-primary transition-colors">Japanese</Link>
              <Link to="/" className="block hover:text-eatsy-primary transition-colors">Mexican</Link>
              <Link to="/" className="block hover:text-eatsy-primary transition-colors">Indian</Link>
              <Link to="/" className="block hover:text-eatsy-primary transition-colors">Chinese</Link>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapPin size={18} className="text-eatsy-primary shrink-0 mt-1" />
                <span>123 Food Avenue, Tasty City, TS 12345</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone size={18} className="text-eatsy-primary" />
                <span>(123) 456-7890</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail size={18} className="text-eatsy-primary" />
                <span>info@eatsy.com</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Eatsy. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link to="/" className="hover:text-foreground transition-colors">Terms of Service</Link>
            <Link to="/" className="hover:text-foreground transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
