
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Send, 
  Clock, 
  MessageCircle, 
  Headphones,
  Star,
  CheckCircle,
  Globe,
  Shield,
  Heart,
  Users
} from 'lucide-react';
import { toast } from 'sonner';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    orderNumber: '',
    category: 'general'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Message sent successfully! We\'ll get back to you within 24 hours.');
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        orderNumber: '',
        category: 'general'
      });
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactMethods = [
    {
      icon: Phone,
      title: 'Call Us',
      description: 'Speak directly with our support team',
      details: ['+91 98765 43210', '+91 87654 32109'],
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      action: 'Call Now'
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'Get detailed help via email',
      details: ['support@eatsy.com', 'help@eatsy.com'],
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      action: 'Send Email'
    },
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Chat with us in real-time',
      details: ['Available 24/7', 'Instant responses'],
      color: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      action: 'Start Chat'
    },
    {
      icon: Headphones,
      title: 'WhatsApp',
      description: 'Message us on WhatsApp',
      details: ['+91 98765 43210', 'Quick replies'],
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      action: 'Message'
    }
  ];

  const supportCategories = [
    { value: 'general', label: 'General Inquiry' },
    { value: 'order', label: 'Order Support' },
    { value: 'delivery', label: 'Delivery Issue' },
    { value: 'payment', label: 'Payment Problem' },
    { value: 'restaurant', label: 'Restaurant Partnership' },
    { value: 'feedback', label: 'Feedback & Suggestions' }
  ];

  const stats = [
    { icon: Users, value: '50K+', label: 'Happy Customers' },
    { icon: Star, value: '4.8', label: 'Average Rating' },
    { icon: Clock, value: '< 2 min', label: 'Response Time' },
    { icon: CheckCircle, value: '99%', label: 'Issue Resolution' }
  ];
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-eatsy-primary/5">
      <div className="container mx-auto px-4 py-12">
        
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-20 h-20 bg-gradient-to-r from-eatsy-primary to-orange-400 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <Headphones size={32} className="text-white" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-5xl font-bold bg-gradient-to-r from-foreground to-eatsy-primary bg-clip-text text-transparent mb-4"
          >
            Get in Touch
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            Have questions, feedback, or need assistance? Our dedicated support team is here to help you 
            have the best food delivery experience possible.
          </motion.p>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
        >
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05 }}
                className="bg-card rounded-2xl p-6 text-center shadow-lg border"
              >
                <IconComponent size={32} className="text-eatsy-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Contact Methods */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-8">Choose Your Preferred Way to Reach Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactMethods.map((method, index) => {
              const IconComponent = method.icon;
              return (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className="bg-card rounded-2xl p-6 shadow-lg border hover:shadow-xl transition-all duration-300"
                >
                  <div className={`w-16 h-16 ${method.bgColor} rounded-2xl flex items-center justify-center mb-4`}>
                    <IconComponent size={24} className={method.color} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{method.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{method.description}</p>
                  <div className="space-y-1 mb-4">
                    {method.details.map((detail, idx) => (
                      <p key={idx} className="text-sm font-medium">{detail}</p>
                    ))}
                  </div>
                  <button className={`w-full py-2 px-4 rounded-xl font-medium transition-colors ${method.color.replace('text-', 'bg-').replace('500', '100')} hover:${method.color.replace('text-', 'bg-').replace('500', '200')} ${method.color}`}>
                    {method.action}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-card rounded-2xl shadow-lg p-8 border">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-eatsy-primary/10 rounded-xl flex items-center justify-center mr-4">
                  <Send size={24} className="text-eatsy-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Send us a Message</h2>
                  <p className="text-muted-foreground">We'll respond within 24 hours</p>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:border-transparent transition-all"
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:border-transparent transition-all"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="category" className="block text-sm font-medium">
                      Category *
                    </label>
                    <select
                      id="category"
                      name="category"
                      required
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:border-transparent transition-all"
                    >
                      {supportCategories.map((cat) => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="orderNumber" className="block text-sm font-medium">
                      Order Number (Optional)
                    </label>
                    <input
                      id="orderNumber"
                      name="orderNumber"
                      type="text"
                      value={formData.orderNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:border-transparent transition-all"
                      placeholder="e.g., #ORD123456"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="subject" className="block text-sm font-medium">
                    Subject *
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:border-transparent transition-all"
                    placeholder="Brief description of your inquiry"
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="message" className="block text-sm font-medium">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:border-transparent transition-all resize-none"
                    placeholder="Please provide details about your inquiry..."
                  />
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-eatsy-primary to-orange-400 hover:from-eatsy-primary/90 hover:to-orange-400/90 text-white py-4 px-6 rounded-xl font-medium flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Send Message</span>
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>
          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.4 }}
            className="space-y-6"
          >
            {/* Office Location */}
            <div className="bg-card rounded-2xl shadow-lg p-6 border">
              <div className="flex items-center mb-4">
                <MapPin className="text-eatsy-primary mr-3" size={24} />
                <h3 className="text-xl font-bold">Our Office</h3>
              </div>
              <div className="space-y-2 text-muted-foreground">
                <p className="font-medium">Eatsy Headquarters</p>
                <p>123 Food Street, Gourmet District</p>
                <p>Mumbai, Maharashtra 400001</p>
                <p>India</p>
              </div>
              <button className="mt-4 w-full bg-muted hover:bg-muted/80 text-foreground py-2 px-4 rounded-lg transition-colors">
                View on Maps
              </button>
            </div>

            {/* Business Hours */}
            <div className="bg-card rounded-2xl shadow-lg p-6 border">
              <div className="flex items-center mb-4">
                <Clock className="text-eatsy-primary mr-3" size={24} />
                <h3 className="text-xl font-bold">Support Hours</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Monday - Friday</span>
                  <span className="font-medium">9:00 AM - 10:00 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Saturday</span>
                  <span className="font-medium">10:00 AM - 11:00 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Sunday</span>
                  <span className="font-medium">10:00 AM - 9:00 PM</span>
                </div>
                <div className="pt-3 border-t border-border">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-green-600">Currently Online</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-card rounded-2xl shadow-lg p-6 border">
              <div className="flex items-center mb-4">
                <Globe className="text-eatsy-primary mr-3" size={24} />
                <h3 className="text-xl font-bold">Quick Help</h3>
              </div>
              <div className="space-y-3">
                <a href="/faq" className="block p-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors">
                  <div className="font-medium">FAQ</div>
                  <div className="text-sm text-muted-foreground">Find answers to common questions</div>
                </a>
                <a href="/track-order" className="block p-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors">
                  <div className="font-medium">Track Order</div>
                  <div className="text-sm text-muted-foreground">Check your order status</div>
                </a>
                <a href="/terms" className="block p-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors">
                  <div className="font-medium">Terms & Privacy</div>
                  <div className="text-sm text-muted-foreground">Read our policies</div>
                </a>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="bg-gradient-to-r from-eatsy-primary/10 to-orange-400/10 rounded-2xl p-6 border border-eatsy-primary/20">
              <div className="flex items-center mb-4">
                <Shield className="text-eatsy-primary mr-3" size={24} />
                <h3 className="text-xl font-bold">Why Choose Eatsy?</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircle size={16} className="text-green-500" />
                  <span className="text-sm">24/7 Customer Support</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Heart size={16} className="text-red-500" />
                  <span className="text-sm">100% Satisfaction Guarantee</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Star size={16} className="text-yellow-500" />
                  <span className="text-sm">4.8/5 Customer Rating</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Map Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
          className="mt-16"
        >
          <h2 className="text-3xl font-bold text-center mb-8">Find Us</h2>
          <div className="h-96 rounded-2xl overflow-hidden shadow-lg border">
            <iframe
              title="Eatsy Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387193.305935303!2d-74.25986548248684!3d40.697149422055685!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1593007696252!5m2!1sen!2s"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
