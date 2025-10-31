import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Pricing = () => {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for trying out our platform',
      features: [
        'Browse all listings',
        'Basic search filters',
        'View AI price estimates',
        'Contact sellers',
        '5 AI reports lifetime'
      ],
      limitations: [
        'Limited AI report details',
        'No advanced analytics'
      ],
      buttonText: 'Get Started',
      buttonLink: '/signup',
      popular: false,
      color: 'gray'
    },
    {
      name: 'Basic',
      price: '$4.99',
      period: 'per month',
      description: 'Great for occasional users',
      features: [
        'Everything in Free',
        '30 AI reports per month',
        'Full AI condition reports',
        'Detailed damage analysis',
        'OBD-II data insights'
      ],
      limitations: [],
      buttonText: 'Get Basic',
      buttonLink: '/signup?plan=basic',
      popular: false,
      color: 'blue'
    },
    {
      name: 'Standard',
      price: '$9.99',
      period: 'per month',
      description: 'Ideal for regular car buyers',
      features: [
        'Everything in Basic',
        '80 AI reports per month',
        'Priority support',
        'Advanced search filters',
        'Detailed analytics'
      ],
      limitations: [],
      buttonText: 'Get Standard',
      buttonLink: '/signup?plan=standard',
      popular: true,
      color: 'green'
    },
    {
      name: 'Premium',
      price: '$29.99',
      period: 'per month',
      description: 'For car dealers and professionals',
      features: [
        'Everything in Standard',
        '250 AI reports per month',
        'Bulk listing management',
        'Advanced analytics dashboard',
        'Export reports to PDF'
      ],
      limitations: [],
      buttonText: 'Get Premium',
      buttonLink: '/signup?plan=premium',
      popular: false,
      color: 'purple'
    },
    {
      name: 'Ultimate',
      price: '$49.99',
      period: 'per month',
      description: 'Maximum capacity for power users',
      features: [
        'Everything in Premium',
        '400 AI reports per month',
        'White-label options',
        'API access',
        'Dedicated support'
      ],
      limitations: [],
      buttonText: 'Get Ultimate',
      buttonLink: '/signup?plan=ultimate',
      popular: false,
      color: 'orange'
    },
    {
      name: 'Custom',
      price: 'Contact Us',
      period: '',
      description: 'Enterprise solutions tailored to your needs',
      features: [
        'Everything in Ultimate',
        'Custom AI report allocation',
        'Dedicated account manager',
        'Custom integrations',
        'Priority API access',
        'SLA guarantees'
      ],
      limitations: [],
      buttonText: 'Contact Sales',
      buttonLink: '/contact',
      isContact: true,
      popular: false,
      color: 'gray'
    }
  ];

  const getColorClasses = (color, popular) => {
    const baseClasses = 'border-2 rounded-2xl p-8 relative transition-all duration-300 hover:shadow-xl';
    
    if (popular) {
      return `${baseClasses} scale-105`; // Will use theme colors
    }
    
    return `${baseClasses}`; // Use theme colors for all
  };

  const getButtonClasses = (color, popular, isContact = false) => {
    if (isContact) {
      return 'w-full py-3 px-6 rounded-lg font-semibold transition-colors duration-200 btn-secondary text-center';
    }
    return 'w-full py-3 px-6 rounded-lg font-semibold transition-colors duration-200 theme-button'; // Use theme button style
  };

  // horizontal scroll/drag state
  const scrollerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef({ startX: 0, scrollLeft: 0 });

  const scrollByAmount = (delta) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const onMouseDown = (e) => {
    setIsDragging(true);
    dragStateRef.current.startX = e.pageX - scrollerRef.current.offsetLeft;
    dragStateRef.current.scrollLeft = scrollerRef.current.scrollLeft;
  };
  const onMouseLeave = () => setIsDragging(false);
  const onMouseUp = () => setIsDragging(false);
  const onMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollerRef.current.offsetLeft;
    const walk = (x - dragStateRef.current.startX) * 1; // drag speed
    scrollerRef.current.scrollLeft = dragStateRef.current.scrollLeft - walk;
  };

  const onTouchStart = (e) => {
    setIsDragging(true);
    dragStateRef.current.startX = e.touches[0].pageX;
    dragStateRef.current.scrollLeft = scrollerRef.current.scrollLeft;
  };
  const onTouchMove = (e) => {
    if (!isDragging) return;
    const x = e.touches[0].pageX;
    const walk = (x - dragStateRef.current.startX) * 1;
    scrollerRef.current.scrollLeft = dragStateRef.current.scrollLeft - walk;
  };
  const onTouchEnd = () => setIsDragging(false);

  return (
    <div className="min-h-screen py-20" style={{
      background: 'linear-gradient(180deg, var(--bg) 0%, color-mix(in srgb, var(--bg), black 12%) 100%)',
      color: 'var(--text)'
    }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: 'var(--text)' }}>
            Choose Your Plan
          </h1>
          <p className="text-xl max-w-3xl mx-auto" style={{ color: 'var(--subtext)' }}>
            Get the most out of our AI-powered car marketplace with features designed for every type of user
          </p>
        </div>

        {/* Pricing Cards - Horizontal Scrollable with Arrows and Drag */}
        <div className="mb-16 relative" style={{ overflow: 'visible' }}>
          {/* Left arrow */}
          <button
            aria-label="scroll left"
            onClick={() => scrollByAmount(-320)}
            className="hidden md:flex items-center justify-center absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full shadow-lg"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-600))', color: '#111', boxShadow: '0 6px 18px var(--accent-glow)' }}
          >
            <i className="fas fa-chevron-left"></i>
          </button>

          {/* Right arrow */}
          <button
            aria-label="scroll right"
            onClick={() => scrollByAmount(320)}
            className="hidden md:flex items-center justify-center absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full shadow-lg"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-600))', color: '#111', boxShadow: '0 6px 18px var(--accent-glow)' }}
          >
            <i className="fas fa-chevron-right"></i>
          </button>

          <div
            ref={scrollerRef}
            className="no-scrollbar flex gap-6 overflow-x-auto overflow-y-visible pt-12 pb-4 px-2 select-none"
            style={{
              scrollbarWidth: 'none',
              scrollBehavior: 'smooth',
              WebkitOverflowScrolling: 'touch'
            }}
            onMouseDown={onMouseDown}
            onMouseLeave={onMouseLeave}
            onMouseUp={onMouseUp}
            onMouseMove={onMouseMove}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {plans.map((plan, index) => (
              <div key={index} className={`card-modern flex-shrink-0 w-80 min-h-[560px] ${getColorClasses(plan.color, plan.popular)}`} style={plan.popular ? { borderColor: 'var(--accent)', boxShadow: '0 8px 24px var(--accent-glow)', overflow: 'visible' } : { overflow: 'visible' }}>
              <div className="flex flex-col h-full">
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20" style={{ pointerEvents: 'none' }}>
                  <span className="px-4 py-1 rounded-full text-sm font-semibold" style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-600))',
                    color: '#111',
                    boxShadow: '0 4px 12px var(--accent-glow)'
                  }}>
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>
                  {plan.name}
                </h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold" style={{ color: 'var(--text)' }}>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="ml-1" style={{ color: 'var(--subtext)' }}>
                    {plan.period}
                  </span>
                  )}
                </div>
                <p style={{ color: 'var(--subtext)' }}>
                  {plan.description}
                </p>
              </div>

              <div className="mb-8 flex-1">
                <h4 className="font-semibold mb-4" style={{ color: 'var(--text)' }}>Features</h4>
                <ul className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <i className="fas fa-check mr-3 mt-1 flex-shrink-0" style={{ color: 'var(--accent)' }}></i>
                      <span style={{ color: 'var(--subtext)' }}>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {plan.limitations.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-4" style={{ color: 'var(--text)' }}>Limitations</h4>
                    <ul className="space-y-2">
                      {plan.limitations.map((limitation, limitationIndex) => (
                        <li key={limitationIndex} className="flex items-start">
                          <i className="fas fa-times mr-3 mt-1 flex-shrink-0" style={{ color: '#ff5252' }}></i>
                          <span className="text-sm" style={{ color: 'var(--subtext)' }}>{limitation}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {plan.isContact ? (
                <a
                  href="mailto:sales@usedcarmarketplace.com?subject=Custom Pricing Inquiry"
                  className={getButtonClasses(plan.color, plan.popular, true)}
                >
                  {plan.buttonText}
                </a>
              ) : (
              <Link
                to={plan.buttonLink}
                  className={getButtonClasses(plan.color, plan.popular, false)}
              >
                {plan.buttonText}
              </Link>
              )}
              </div>
            </div>
          ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12" style={{ color: 'var(--text)' }}>
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-8">
            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--text)' }}>
                What's included in the AI analysis?
              </h3>
              <p style={{ color: 'var(--subtext)' }}>
                Our AI analyzes vehicle images, OBD-II data, market trends, and condition to provide comprehensive reports including price estimates, damage detection, and maintenance insights.
              </p>
            </div>

            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--text)' }}>
                Can I change my plan anytime?
              </h3>
              <p style={{ color: 'var(--subtext)' }}>
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any billing differences.
              </p>
            </div>

            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--text)' }}>
                How are AI reports counted?
              </h3>
              <p style={{ color: 'var(--subtext)' }}>
                Each AI report generation counts as one report. Free tier includes 5 lifetime reports. Paid tiers include monthly report allocations that reset each month.
              </p>
            </div>

            <div className="card-modern p-6">
              <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--text)' }}>
                What payment methods do you accept?
              </h3>
              <p style={{ color: 'var(--subtext)' }}>
                We accept all major credit cards, PayPal, and bank transfers. All payments are processed securely through our payment partners.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold mb-6" style={{ color: 'var(--text)' }}>
            Ready to get started?
          </h2>
          <p className="text-xl mb-8" style={{ color: 'var(--subtext)' }}>
            Join thousands of satisfied users who trust our AI-powered platform
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="theme-button px-8 py-4 rounded-lg font-semibold"
            >
              Start Free Trial
            </Link>
            <Link
              to="/marketplace"
              className="btn-secondary px-8 py-4 rounded-lg font-semibold"
            >
              Browse Listings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
