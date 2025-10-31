import { Link } from 'react-router-dom';

const AboutUs = () => {
  return (
    <div className="min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6" style={{color: 'var(--text)'}}>
            About Us
          </h1>
          <p className="text-xl" style={{color: 'var(--subtext)'}}>
            Meet the team behind the Used Car Marketplace
          </p>
        </div>

        {/* Project Overview */}
        <div className="mb-16">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <h2 className="text-3xl font-bold mb-6" style={{color: 'var(--text)'}}>
              Our Project
            </h2>
            <div className="prose prose-lg max-w-none" style={{color: 'var(--subtext)'}}>
              <p className="mb-4">
                The <strong style={{color: 'var(--accent)'}}>Used Car Marketplace</strong> is our Final Year Project (FYP) 
                developed as part of our Bachelor of Science in Computer Science program. This comprehensive platform 
                revolutionizes the way people buy and sell used cars by integrating cutting-edge AI technology.
              </p>
              <p className="mb-4">
                Our platform features AI-powered condition scoring, intelligent pricing suggestions, and comprehensive 
                vehicle analysis to help both buyers and sellers make informed decisions. We've built a complete 
                ecosystem that includes user authentication, listing management, review systems, and administrative 
                controls.
              </p>
              <p className="mb-4">
                The project demonstrates our understanding of full-stack development, modern web technologies, 
                artificial intelligence integration, and user experience design. It showcases our ability to create 
                production-ready applications that solve real-world problems in the automotive industry.
              </p>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12" style={{color: 'var(--text)'}}>
            Our Team
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Jawad */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 text-center">
              <div className="mb-6">
                <img 
                  src="/images/jawad.jpeg" 
                  alt="Muhammad Jawad Ahmed"
                  className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white/20"
                />
              </div>
              <h3 className="text-2xl font-bold mb-2" style={{color: 'var(--text)'}}>
                Muhammad Jawad Ahmed
              </h3>
              <p className="text-lg mb-4" style={{color: 'var(--accent)'}}>
                Full-Stack Developer
              </p>
              <div className="space-y-2" style={{color: 'var(--subtext)'}}>
                <p><strong>Program:</strong> Bachelor of Science in Computer Science</p>
                <p><strong>Institution:</strong> Lahore Garrison University</p>
                <p><strong>Session:</strong> 2022-2026</p>
              </div>
            </div>

            {/* Faizan */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 text-center">
              <div className="mb-6">
                <img 
                  src="/images/faizan.jpeg" 
                  alt="Muhammad Faizan Safdar"
                  className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white/20"
                />
              </div>
              <h3 className="text-2xl font-bold mb-2" style={{color: 'var(--text)'}}>
                Muhammad Faizan Safdar
              </h3>
              <p className="text-lg mb-4" style={{color: 'var(--accent)'}}>
                Full-Stack Developer
              </p>
              <div className="space-y-2" style={{color: 'var(--subtext)'}}>
                <p><strong>Program:</strong> Bachelor of Science in Computer Science</p>
                <p><strong>Institution:</strong> Lahore Garrison University</p>
                <p><strong>Session:</strong> 2022-2026</p>
              </div>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <h2 className="text-3xl font-bold mb-6" style={{color: 'var(--text)'}}>
              Technology Stack
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4" style={{color: 'var(--accent)'}}>
                  Frontend
                </h3>
                <ul className="space-y-2" style={{color: 'var(--subtext)'}}>
                  <li>• React.js with modern hooks</li>
                  <li>• Tailwind CSS for styling</li>
                  <li>• React Router for navigation</li>
                  <li>• Context API for state management</li>
                  <li>• Responsive design principles</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-4" style={{color: 'var(--accent)'}}>
                  Backend
                </h3>
                <ul className="space-y-2" style={{color: 'var(--subtext)'}}>
                  <li>• Node.js with Express.js</li>
                  <li>• MongoDB with Mongoose ODM</li>
                  <li>• JWT authentication</li>
                  <li>• Cloudinary for image storage</li>
                  <li>• AI integration for vehicle analysis</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mb-16">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <h2 className="text-3xl font-bold mb-6" style={{color: 'var(--text)'}}>
              Key Features
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                  boxShadow: '0 8px 26px var(--accent-glow)'
                }}>
                  <i className="fas fa-robot text-black text-xl"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2" style={{color: 'var(--text)'}}>
                  AI-Powered Analysis
                </h3>
                <p style={{color: 'var(--subtext)'}}>
                  Intelligent vehicle condition scoring and pricing suggestions
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                  boxShadow: '0 8px 26px var(--accent-glow)'
                }}>
                  <i className="fas fa-shield-alt text-black text-xl"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2" style={{color: 'var(--text)'}}>
                  Secure Platform
                </h3>
                <p style={{color: 'var(--subtext)'}}>
                  Robust authentication and data protection systems
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                  boxShadow: '0 8px 26px var(--accent-glow)'
                }}>
                  <i className="fas fa-mobile-alt text-black text-xl"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2" style={{color: 'var(--text)'}}>
                  Responsive Design
                </h3>
                <p style={{color: 'var(--subtext)'}}>
                  Optimized for all devices and screen sizes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <h2 className="text-3xl font-bold mb-4" style={{color: 'var(--text)'}}>
              Ready to Explore?
            </h2>
            <p className="text-lg mb-6" style={{color: 'var(--subtext)'}}>
              Discover our marketplace and experience the future of used car trading
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/marketplace"
                className="px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                  color: 'black',
                  boxShadow: '0 8px 26px var(--accent-glow)'
                }}
              >
                Browse Marketplace
              </Link>
              <Link 
                to="/listings/new"
                className="px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 border-2"
                style={{
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)'
                }}
              >
                Sell Your Car
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
