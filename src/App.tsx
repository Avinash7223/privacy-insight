import React, { useState, useEffect } from 'react';

// ========================================
// TYPE DEFINITIONS
// ========================================

interface CookieData {
  name: string;
  type: 'essential' | 'analytics' | 'advertising' | 'unknown';
  domain: string;
  simulated: boolean;
}

interface FingerprintData {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  colorDepth: number;
  platform: string;
}

interface TrackerData {
  domain: string;
  type: 'analytics' | 'advertising' | 'social' | 'unknown';
  simulated: boolean;
}

interface ModuleOutputs {
  cookies: CookieData[];
  fingerprint: FingerprintData;
  trackers: TrackerData[];
}

interface PrivacyScore {
  total: number;
  breakdown: {
    cookies: number;
    fingerprinting: number;
    trackers: number;
  };
  explanation: string;
}

interface MCQQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: 'cookies' | 'fingerprinting' | 'trackers' | 'general';
}

interface AttackVector {
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  example: string;
  prevention: string[];
}

// ========================================
// SIMULATED DATA GENERATION
// ========================================

const generateSimulatedData = (): ModuleOutputs => {
  return {
    cookies: [
      { name: '_ga', type: 'analytics', domain: 'example.com', simulated: true },
      { name: '_fbp', type: 'advertising', domain: 'facebook.com', simulated: true },
      { name: 'session_id', type: 'essential', domain: 'example.com', simulated: true },
    ],
    fingerprint: {
      userAgent: navigator.userAgent,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      colorDepth: window.screen.colorDepth,
      platform: navigator.platform,
    },
    trackers: [
      { domain: 'google-analytics.com', type: 'analytics', simulated: true },
      { domain: 'doubleclick.net', type: 'advertising', simulated: true },
    ],
  };
};

// ========================================
// MCQ QUESTIONS DATABASE
// ========================================

const mcqQuestions: MCQQuestion[] = [
  {
    id: 1,
    question: "What is the primary purpose of third-party cookies?",
    options: [
      "To store your website preferences",
      "To track your behavior across multiple websites",
      "To improve website loading speed",
      "To encrypt your passwords"
    ],
    correctAnswer: 1,
    explanation: "Third-party cookies are set by domains other than the one you're visiting. They enable cross-site tracking, allowing advertisers to follow your browsing behavior across multiple websites to build detailed profiles for targeted advertising.",
    category: 'cookies'
  },
  {
    id: 2,
    question: "Which of the following is NOT typically used in browser fingerprinting?",
    options: [
      "Screen resolution and color depth",
      "Your email address",
      "Installed fonts and plugins",
      "Browser version and timezone"
    ],
    correctAnswer: 1,
    explanation: "Browser fingerprinting collects technical characteristics of your device and browser, not personal information like email addresses. It combines attributes like screen size, timezone, fonts, and browser details to create a unique identifier.",
    category: 'fingerprinting'
  },
  {
    id: 3,
    question: "What is the most effective way to prevent browser fingerprinting?",
    options: [
      "Clear your cookies regularly",
      "Use a VPN",
      "Use privacy-focused browsers with fingerprint randomization",
      "Disable JavaScript completely"
    ],
    correctAnswer: 2,
    explanation: "Privacy-focused browsers like Brave or Firefox with privacy extensions can randomize fingerprinting attributes, making your browser appear different on each visit. While disabling JavaScript helps, it breaks most websites. VPNs only hide your IP, not browser characteristics.",
    category: 'fingerprinting'
  },
  {
    id: 4,
    question: "Which tracking method can identify you even in incognito/private browsing mode?",
    options: [
      "First-party cookies only",
      "Browser fingerprinting",
      "Session cookies",
      "None of the above"
    ],
    correctAnswer: 1,
    explanation: "Browser fingerprinting works in incognito mode because it doesn't rely on stored data. It collects your device's unique characteristics (screen size, fonts, GPU, etc.) which remain the same regardless of browsing mode.",
    category: 'general'
  },
  {
    id: 5,
    question: "What does GDPR require websites to do regarding cookies?",
    options: [
      "Ban all cookies completely",
      "Obtain explicit consent before setting non-essential cookies",
      "Only allow cookies from the same country",
      "Encrypt all cookies"
    ],
    correctAnswer: 1,
    explanation: "GDPR (General Data Protection Regulation) requires websites to obtain clear, explicit consent from users before setting non-essential cookies. Essential cookies for site functionality can be set without consent, but tracking and advertising cookies require user permission.",
    category: 'cookies'
  },
  {
    id: 6,
    question: "What is 'canvas fingerprinting'?",
    options: [
      "A method to draw graphics on websites",
      "Using slight rendering differences to identify browsers",
      "A type of secure login system",
      "A way to block advertisements"
    ],
    correctAnswer: 1,
    explanation: "Canvas fingerprinting exploits how different devices render graphics. The same image drawn on HTML5 canvas produces slightly different pixel patterns on different devices due to hardware/software variations. These unique patterns create a fingerprint.",
    category: 'fingerprinting'
  },
  {
    id: 7,
    question: "Which of these is considered an 'essential' cookie?",
    options: [
      "Facebook tracking pixel",
      "Google Analytics cookie",
      "Shopping cart session cookie",
      "Advertisement preference cookie"
    ],
    correctAnswer: 2,
    explanation: "Essential cookies are necessary for basic website functionality. Shopping cart cookies maintain your session and selected items. Analytics, advertising, and social media cookies are non-essential as they serve tracking purposes rather than core functionality.",
    category: 'cookies'
  },
  {
    id: 8,
    question: "What vulnerability does 'cross-site tracking' exploit?",
    options: [
      "Weak passwords",
      "Shared cookies across multiple websites",
      "Unencrypted WiFi connections",
      "Outdated software"
    ],
    correctAnswer: 1,
    explanation: "Cross-site tracking exploits third-party cookies that work across multiple websites. When you visit sites with the same tracker (e.g., Facebook pixel), that tracker can build a profile of all your visits, creating a comprehensive browsing history.",
    category: 'trackers'
  }
];

// ========================================
// ATTACK VECTORS DATABASE
// ========================================

const attackVectors: AttackVector[] = [
  {
    name: "Cross-Site Tracking (XST)",
    description: "Malicious actors use third-party cookies and tracking scripts to monitor your browsing across multiple websites, building detailed behavioral profiles without your knowledge.",
    severity: "high",
    example: "You visit a shopping website that includes Facebook's tracking pixel. Facebook can now see what products you viewed. When you visit a news site with the same pixel, Facebook connects both visits to build an advertising profile, even if you never logged into Facebook.",
    prevention: [
      "Use browser extensions like Privacy Badger or uBlock Origin to block third-party trackers",
      "Enable 'Do Not Track' in browser settings",
      "Use Firefox with Enhanced Tracking Protection",
      "Regularly clear cookies or use private browsing mode",
      "Consider using Brave browser with built-in tracker blocking"
    ]
  },
  {
    name: "Advanced Fingerprinting Attacks",
    description: "Sophisticated tracking techniques that identify you by collecting unique device and browser characteristics, bypassing cookie-based privacy protections entirely.",
    severity: "critical",
    example: "A tracking company uses canvas fingerprinting, WebGL rendering, audio fingerprinting, and font detection simultaneously. Even with all cookies blocked and VPN active, they create a unique identifier from your device's rendering quirks that persists across sessions and browsers.",
    prevention: [
      "Use Tor Browser for maximum fingerprint resistance",
      "Install browser extensions like CanvasBlocker or Trace",
      "Use Firefox with privacy.resistFingerprinting enabled in about:config",
      "Regularly update your browser to get latest anti-fingerprinting features",
      "Avoid browser plugins/extensions that increase your fingerprint uniqueness",
      "Use common screen resolutions and don't maximize browser window"
    ]
  },
  {
    name: "Cookie Hijacking (Session Hijacking)",
    description: "Attackers steal your session cookies to impersonate you on websites, gaining unauthorized access to your accounts without needing passwords.",
    severity: "critical",
    example: "You use public WiFi at a coffee shop. An attacker on the same network intercepts your unencrypted HTTP traffic and steals your session cookie. They paste it into their browser and gain full access to your email account, appearing as you to the server.",
    prevention: [
      "Only visit HTTPS websites (look for padlock icon)",
      "Avoid public WiFi for sensitive activities",
      "Use a VPN on untrusted networks",
      "Enable two-factor authentication (2FA) on all accounts",
      "Log out of sensitive websites when finished",
      "Use browser extensions that force HTTPS connections (HTTPS Everywhere)"
    ]
  },
  {
    name: "Supercookie Attacks",
    description: "Advanced tracking using storage mechanisms beyond standard cookies (ETags, HSTS, cache-based tracking) that are harder to detect and remove.",
    severity: "high",
    example: "You clear all cookies and browsing history. However, a tracking company stored an identifier in your browser cache, HSTS pinning data, and HTML5 local storage. When you revisit websites, these 'supercookies' are read, and your tracking ID is restored automatically.",
    prevention: [
      "Use privacy-focused browsers with supercookie protection (Brave, Firefox)",
      "Regularly clear all browsing data, not just cookies",
      "Clear cache, offline website data, and local storage",
      "Use private/incognito mode for sensitive browsing",
      "Install browser extensions that clear multiple storage types",
      "Consider using browser profiles or separate browsers for different activities"
    ]
  },
  {
    name: "Behavioral Tracking & Profiling",
    description: "Long-term monitoring of your online behavior to build psychological profiles used for manipulation, price discrimination, or targeted exploitation.",
    severity: "medium",
    example: "An e-commerce site tracks your browsing patterns over months: search terms, time spent on products, purchase history. They notice you always buy premium products and automatically show you higher prices. They see you browse late at night when tired and target you with impulse-buy promotions then.",
    prevention: [
      "Use multiple browsers or browser profiles for different activities",
      "Clear cookies between shopping sessions",
      "Use price comparison tools and incognito mode when shopping",
      "Search for products in multiple browsers to compare pricing",
      "Use browser extensions that block tracking scripts",
      "Be aware that free services often monetize through behavioral data"
    ]
  },
  {
    name: "Real-Time Bidding (RTB) Data Leakage",
    description: "When you visit websites with ads, your browsing data is broadcast to hundreds of companies in milliseconds through ad auctions, exposing sensitive information.",
    severity: "high",
    example: "You visit a medical website about a sensitive health condition. The ad slots on that page trigger a real-time bidding auction. Within 100 milliseconds, information about your visit (including the URL, your location, and device details) is sent to 300+ advertising companies globally, even if no ad is ultimately shown.",
    prevention: [
      "Use ad-blockers (uBlock Origin, AdBlock Plus) to prevent RTB auctions",
      "Install Privacy Badger to block invisible trackers",
      "Use Brave browser with built-in ad and tracker blocking",
      "Enable Firefox's Enhanced Tracking Protection",
      "Consider using Pi-hole for network-wide ad blocking",
      "Be especially cautious on health, financial, and sensitive topic websites"
    ]
  }
];

// ========================================
// PRIVACY SCORE CALCULATION ENGINE
// ========================================

const calculatePrivacyScore = (data: ModuleOutputs, blockThirdParty: boolean): PrivacyScore => {
  let cookieScore = 0;
  let fingerprintScore = 30;
  let trackerScore = 0;

  data.cookies.forEach(cookie => {
    if (blockThirdParty && cookie.type !== 'essential') {
      return;
    }
    switch (cookie.type) {
      case 'essential':
        cookieScore += 5;
        break;
      case 'analytics':
        cookieScore += 15;
        break;
      case 'advertising':
        cookieScore += 25;
        break;
      default:
        cookieScore += 10;
    }
  });

  data.trackers.forEach(tracker => {
    if (blockThirdParty) {
      return;
    }
    switch (tracker.type) {
      case 'analytics':
        trackerScore += 15;
        break;
      case 'advertising':
        trackerScore += 25;
        break;
      default:
        trackerScore += 10;
    }
  });

  const total = Math.min(100, cookieScore + fingerprintScore + trackerScore);

  const explanation = `Your privacy score is ${total}/100. Higher scores indicate more tracking signals detected. ${
    blockThirdParty ? 'Third-party blocking simulation is active.' : ''
  }`;

  return {
    total,
    breakdown: {
      cookies: cookieScore,
      fingerprinting: fingerprintScore,
      trackers: trackerScore,
    },
    explanation,
  };
};

// ========================================
// MAIN DASHBOARD COMPONENT
// ========================================

export default function PrivacyInsightDashboard() {
  const [moduleData, setModuleData] = useState<ModuleOutputs | null>(null);
  const [blockThirdParty, setBlockThirdParty] = useState(false);
  const [privacyScore, setPrivacyScore] = useState<PrivacyScore | null>(null);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [currentSection, setCurrentSection] = useState<'dashboard' | 'attacks' | 'quiz'>('dashboard');
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [selectedAttack, setSelectedAttack] = useState<AttackVector | null>(null);

  useEffect(() => {
    const data = generateSimulatedData();
    setModuleData(data);
  }, []);

  useEffect(() => {
    if (moduleData) {
      const score = calculatePrivacyScore(moduleData, blockThirdParty);
      setPrivacyScore(score);
    }
  }, [moduleData, blockThirdParty]);

  const handleQuizAnswer = (questionId: number, answerIndex: number) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
  };

  const calculateQuizScore = () => {
    let correct = 0;
    mcqQuestions.forEach(q => {
      if (quizAnswers[q.id] === q.correctAnswer) correct++;
    });
    return correct;
  };

  if (!moduleData || !privacyScore) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading Privacy Insight Dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Ethics Notice */}
      <div style={styles.ethicsNotice}>
        <strong>🔒 Ethics Notice:</strong> This is an educational tool. All tracking demonstrations
        are simulated. No personal data is collected, stored, or transmitted. All analysis occurs
        locally in your browser.
      </div>

      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.title}>Privacy Insight Dashboard</h1>
        <p style={styles.subtitle}>Understanding Web Privacy & Tracking</p>
      </header>

      {/* Navigation Tabs */}
      <div style={styles.tabContainer}>
        <button
          style={{
            ...styles.tab,
            ...(currentSection === 'dashboard' ? styles.activeTab : {})
          }}
          onClick={() => setCurrentSection('dashboard')}
        >
          📊 Dashboard
        </button>
        <button
          style={{
            ...styles.tab,
            ...(currentSection === 'attacks' ? styles.activeTab : {})
          }}
          onClick={() => setCurrentSection('attacks')}
        >
          🛡️ Attack Vectors
        </button>
        <button
          style={{
            ...styles.tab,
            ...(currentSection === 'quiz' ? styles.activeTab : {})
          }}
          onClick={() => setCurrentSection('quiz')}
        >
          🎓 Knowledge Quiz
        </button>
      </div>

      {/* Dashboard Section */}
      {currentSection === 'dashboard' && (
        <>
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Your Privacy Score</h2>
            <div style={styles.scoreContainer}>
              <div style={styles.scoreCircle}>
                <span style={styles.scoreNumber}>{privacyScore.total}</span>
                <span style={styles.scoreLabel}>/100</span>
              </div>
              <div style={styles.scoreExplanation}>
                <p>{privacyScore.explanation}</p>
                <div style={styles.scoreBreakdown}>
                  <div>Cookies: {privacyScore.breakdown.cookies} points</div>
                  <div>Fingerprinting: {privacyScore.breakdown.fingerprinting} points</div>
                  <div>Trackers: {privacyScore.breakdown.trackers} points</div>
                </div>
              </div>
            </div>
            <button
              style={styles.tooltipButton}
              onMouseEnter={() => setActiveTooltip('score')}
              onMouseLeave={() => setActiveTooltip(null)}
            >
              How is this calculated?
            </button>
            {activeTooltip === 'score' && (
              <div style={styles.tooltip}>
                The privacy score aggregates signals from cookies (0-50 pts), browser fingerprinting
                (30 pts base), and third-party trackers (0-50 pts). Higher scores indicate more
                tracking exposure. This is a simplified educational model.
              </div>
            )}
          </div>

          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Interactive Simulation</h2>
            <label style={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={blockThirdParty}
                onChange={(e) => setBlockThirdParty(e.target.checked)}
                style={styles.checkbox}
              />
              <span>Simulate blocking third-party cookies & trackers</span>
            </label>
            <p style={styles.infoText}>
              <em>
                This toggle demonstrates how blocking third-party content might reduce your privacy
                score. No actual blocking occurs—this is purely educational.
              </em>
            </p>
          </div>

          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>
              Cookies Detected
              <button
                style={styles.infoButton}
                onMouseEnter={() => setActiveTooltip('cookies')}
                onMouseLeave={() => setActiveTooltip(null)}
              >
                ℹ️
              </button>
            </h2>
            {activeTooltip === 'cookies' && (
              <div style={styles.tooltip}>
                <strong>What are cookies?</strong> Small text files stored by websites to remember your
                preferences, login status, or track your behavior across sites. Third-party cookies
                enable cross-site tracking.
              </div>
            )}
            <CookiesList cookies={moduleData.cookies} blocked={blockThirdParty} />
          </div>

          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>
              Browser Fingerprint
              <button
                style={styles.infoButton}
                onMouseEnter={() => setActiveTooltip('fingerprint')}
                onMouseLeave={() => setActiveTooltip(null)}
              >
                ℹ️
              </button>
            </h2>
            {activeTooltip === 'fingerprint' && (
              <div style={styles.tooltip}>
                <strong>What is fingerprinting?</strong> Websites can identify you by collecting unique
                characteristics of your browser and device (screen size, timezone, fonts, etc.), even
                without cookies. This is harder to block.
              </div>
            )}
            <FingerprintDisplay fingerprint={moduleData.fingerprint} />
          </div>

          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>
              Third-Party Trackers
              <button
                style={styles.infoButton}
                onMouseEnter={() => setActiveTooltip('trackers')}
                onMouseLeave={() => setActiveTooltip(null)}
              >
                ℹ️
              </button>
            </h2>
            {activeTooltip === 'trackers' && (
              <div style={styles.tooltip}>
                <strong>What are trackers?</strong> Scripts from external domains (like analytics or ad
                networks) that monitor your behavior across multiple websites to build profiles for
                targeting.
              </div>
            )}
            <TrackersList trackers={moduleData.trackers} blocked={blockThirdParty} />
          </div>

          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Privacy Signal Visualization</h2>
            <PrivacyChart breakdown={privacyScore.breakdown} />
          </div>
        </>
      )}

      {/* Attack Vectors Section */}
      {currentSection === 'attacks' && (
        <>
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Understanding Privacy Attack Vectors</h2>
            <p style={styles.infoText}>
              Learn about real-world tracking and attack methods, their severity, and practical
              prevention strategies. Click on any attack to see detailed information.
            </p>
          </div>

          <div style={styles.attackGrid}>
            {attackVectors.map((attack, idx) => (
              <div
                key={idx}
                style={styles.attackCard}
                onClick={() => setSelectedAttack(attack)}
              >
                <div style={styles.attackHeader}>
                  <h3 style={styles.attackName}>{attack.name}</h3>
                  <span style={getSeverityStyle(attack.severity)}>
                    {attack.severity.toUpperCase()}
                  </span>
                </div>
                <p style={styles.attackDescription}>{attack.description}</p>
                <div style={styles.clickPrompt}>Click for details →</div>
              </div>
            ))}
          </div>

          {selectedAttack && (
            <div style={styles.modal} onClick={() => setSelectedAttack(null)}>
              <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <button
                  style={styles.closeButton}
                  onClick={() => setSelectedAttack(null)}
                >
                  ✕
                </button>
                <h2 style={styles.modalTitle}>{selectedAttack.name}</h2>
                <span style={getSeverityStyle(selectedAttack.severity)}>
                  {selectedAttack.severity.toUpperCase()} SEVERITY
                </span>
                
                <div style={styles.modalSection}>
                  <h3 style={styles.modalSectionTitle}>📋 Description</h3>
                  <p>{selectedAttack.description}</p>
                </div>

                <div style={styles.modalSection}>
                  <h3 style={styles.modalSectionTitle}>⚠️ Real-World Example</h3>
                  <div style={styles.exampleBox}>
                    {selectedAttack.example}
                  </div>
                </div>

                <div style={styles.modalSection}>
                  <h3 style={styles.modalSectionTitle}>🛡️ Prevention Strategies</h3>
                  <ul style={styles.preventionList}>
                    {selectedAttack.prevention.map((prev, idx) => (
                      <li key={idx} style={styles.preventionItem}>{prev}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Quiz Section */}
      {currentSection === 'quiz' && (
        <>
          <div style={styles.panel}>
            <h2 style={styles.panelTitle}>Test Your Privacy Knowledge</h2>
            <p style={styles.infoText}>
              Answer these questions to test your understanding of web privacy and tracking.
              {quizSubmitted && (
                <strong style={{ color: '#2e7d32', marginLeft: '10px' }}>
                  Score: {calculateQuizScore()} / {mcqQuestions.length}
                </strong>
              )}
            </p>
          </div>

          {mcqQuestions.map((question, idx) => (
            <div key={question.id} style={styles.panel}>
              <h3 style={styles.questionTitle}>
                Question {idx + 1}: {question.question}
              </h3>
              <div style={styles.optionsContainer}>
                {question.options.map((option, optIdx) => {
                  const isSelected = quizAnswers[question.id] === optIdx;
                  const isCorrect = optIdx === question.correctAnswer;
                  const showResult = quizSubmitted && isSelected;
                  
                  return (
                    <label
                      key={optIdx}
                      style={{
                        ...styles.optionLabel,
                        ...(isSelected ? styles.selectedOption : {}),
                        ...(showResult && isCorrect ? styles.correctOption : {}),
                        ...(showResult && !isCorrect ? styles.incorrectOption : {})
                      }}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        checked={isSelected}
                        onChange={() => handleQuizAnswer(question.id, optIdx)}
                        disabled={quizSubmitted}
                        style={styles.radioInput}
                      />
                      <span>{option}</span>
                      {showResult && isCorrect && <span style={styles.resultIcon}>✓</span>}
                      {showResult && !isCorrect && <span style={styles.resultIcon}>✗</span>}
                    </label>
                  );
                })}
              </div>
              {quizSubmitted && (
                <div style={styles.explanation}>
                  <strong>Explanation:</strong> {question.explanation}
                </div>
              )}
            </div>
          ))}

          <div style={styles.panel}>
            <button
              style={styles.submitButton}
              onClick={() => setQuizSubmitted(true)}
              disabled={Object.keys(quizAnswers).length < mcqQuestions.length || quizSubmitted}
            >
              {quizSubmitted ? 'Quiz Submitted' : 'Submit Quiz'}
            </button>
            {quizSubmitted && (
              <button
                style={{ ...styles.submitButton, backgroundColor: '#ff9800', marginLeft: '12px' }}
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
              >
                Reset Quiz
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ========================================
// SUB-COMPONENTS
// ========================================

function CookiesList({ cookies, blocked }: { cookies: CookieData[]; blocked: boolean }) {
  const displayCookies = blocked
    ? cookies.filter((c) => c.type === 'essential')
    : cookies;

  return (
    <div style={styles.itemList}>
      {displayCookies.map((cookie, idx) => (
        <div key={idx} style={styles.item}>
          <div style={styles.itemHeader}>
            <strong>{cookie.name}</strong>
            <span style={getCookieTypeStyle(cookie.type)}>{cookie.type}</span>
          </div>
          <div style={styles.itemDetail}>Domain: {cookie.domain}</div>
          {cookie.simulated && <div style={styles.simulatedBadge}>Simulated</div>}
        </div>
      ))}
      {blocked && cookies.length > displayCookies.length && (
        <div style={styles.blockedNotice}>
          {cookies.length - displayCookies.length} non-essential cookies blocked (simulated)
        </div>
      )}
    </div>
  );
}

function FingerprintDisplay({ fingerprint }: { fingerprint: FingerprintData }) {
  return (
    <div style={styles.fingerprintGrid}>
      <div style={styles.fingerprintItem}>
        <strong>User Agent:</strong> {fingerprint.userAgent.substring(0, 50)}...
      </div>
      <div style={styles.fingerprintItem}>
        <strong>Screen:</strong> {fingerprint.screenResolution}
      </div>
      <div style={styles.fingerprintItem}>
        <strong>Timezone:</strong> {fingerprint.timezone}
      </div>
      <div style={styles.fingerprintItem}>
        <strong>Language:</strong> {fingerprint.language}
      </div>
      <div style={styles.fingerprintItem}>
        <strong>Color Depth:</strong> {fingerprint.colorDepth}-bit
      </div>
      <div style={styles.fingerprintItem}>
        <strong>Platform:</strong> {fingerprint.platform}
      </div>
    </div>
  );
}

function TrackersList({ trackers, blocked }: { trackers: TrackerData[]; blocked: boolean }) {
  const displayTrackers = blocked ? [] : trackers;

  return (
    <div style={styles.itemList}>
      {displayTrackers.map((tracker, idx) => (
        <div key={idx} style={styles.item}>
          <div style={styles.itemHeader}>
            <strong>{tracker.domain}</strong>
            <span style={getTrackerTypeStyle(tracker.type)}>{tracker.type}</span>
          </div>
          {tracker.simulated && <div style={styles.simulatedBadge}>Simulated</div>}
        </div>
      ))}
      {blocked && trackers.length > 0 && (
        <div style={styles.blockedNotice}>
          {trackers.length} third-party trackers blocked (simulated)
        </div>
      )}
    </div>
  );
}

function PrivacyChart({ breakdown }: { breakdown: PrivacyScore['breakdown'] }) {
  const total = breakdown.cookies + breakdown.fingerprinting + breakdown.trackers;
  const cookiePercent = (breakdown.cookies / total) * 100;
  const fingerprintPercent = (breakdown.fingerprinting / total) * 100;
  const trackerPercent = (breakdown.trackers / total) * 100;

  return (
    <svg width="100%" height="200" style={styles.chart}>
      <rect
        x="50"
        y="30"
        width={`${cookiePercent * 3}%`}
        height="30"
        fill="#ff6b6b"
        opacity="0.8"
      />
      <text x="10" y="50" fontSize="14" fill="#333">
        Cookies
      </text>
      <text x={`${cookiePercent * 3 + 55}%`} y="50" fontSize="12" fill="#333">
        {breakdown.cookies} pts
      </text>

      <rect
        x="50"
        y="80"
        width={`${fingerprintPercent * 3}%`}
        height="30"
        fill="#ffa500"
        opacity="0.8"
      />
      <text x="10" y="100" fontSize="14" fill="#333">
        Fingerprint
      </text>
      <text x={`${fingerprintPercent * 3 + 55}%`} y="100" fontSize="12" fill="#333">
        {breakdown.fingerprinting} pts
      </text>

      <rect
        x="50"
        y="130"
        width={`${trackerPercent * 3}%`}
        height="30"
        fill="#ee5a6f"
        opacity="0.8"
      />
      <text x="10" y="150" fontSize="14" fill="#333">
        Trackers
      </text>
      <text x={`${trackerPercent * 3 + 55}%`} y="150" fontSize="12" fill="#333">
        {breakdown.trackers} pts
      </text>
    </svg>
  );
}

// ========================================
// HELPER FUNCTIONS
// ========================================

function getCookieTypeStyle(type: string) {
  const baseStyle = { ...styles.badge };
  switch (type) {
    case 'essential':
      return { ...baseStyle, backgroundColor: '#4caf50' };
    case 'analytics':
      return { ...baseStyle, backgroundColor: '#ff9800' };
    case 'advertising':
      return { ...baseStyle, backgroundColor: '#f44336' };
    default:
      return { ...baseStyle, backgroundColor: '#9e9e9e' };
  }
}

function getTrackerTypeStyle(type: string) {
  const baseStyle = { ...styles.badge };
  switch (type) {
    case 'analytics':
      return { ...baseStyle, backgroundColor: '#ff9800' };
    case 'advertising':
      return { ...baseStyle, backgroundColor: '#f44336' };
    default:
      return { ...baseStyle, backgroundColor: '#9e9e9e' };
  }
}

function getSeverityStyle(severity: string): React.CSSProperties {
  const baseStyle: React.CSSProperties = {
    padding: '6px 14px',
    borderRadius: '16px',
    fontSize: '11px',
    fontWeight: 'bold',
    letterSpacing: '0.5px'
  };
  
  switch (severity) {
    case 'critical':
      return { ...baseStyle, backgroundColor: '#d32f2f', color: 'white' };
    case 'high':
      return { ...baseStyle, backgroundColor: '#f57c00', color: 'white' };
    case 'medium':
      return { ...baseStyle, backgroundColor: '#fbc02d', color: '#333' };
    case 'low':
      return { ...baseStyle, backgroundColor: '#388e3c', color: 'white' };
    default:
      return { ...baseStyle, backgroundColor: '#757575', color: 'white' };
  }
}

// ========================================
// STYLES
// ========================================

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    backgroundColor: '#f5f5f5',
    minHeight: '100vh',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#666',
  },
  ethicsNotice: {
    backgroundColor: '#e3f2fd',
    border: '2px solid #2196f3',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '24px',
    fontSize: '14px',
    color: '#0d47a1',
    animation: 'fadeIn 0.5s ease-in',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
    animation: 'fadeIn 0.5s ease-in',
  },
  title: {
    fontSize: '36px',
    color: '#1a237e',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '18px',
    color: '#666',
    margin: 0,
  },
  tabContainer: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  tab: {
    flex: 1,
    minWidth: '150px',
    padding: '14px 24px',
    backgroundColor: 'white',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  activeTab: {
    backgroundColor: '#1a237e',
    color: 'white',
    borderColor: '#1a237e',
  },
  panel: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    animation: 'slideUp 0.5s ease-out',
    position: 'relative',
  },
  panelTitle: {
    fontSize: '24px',
    color: '#1a237e',
    marginTop: 0,
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  scoreContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '32px',
    flexWrap: 'wrap',
  },
  scoreCircle: {
    width: '150px',
    height: '150px',
    borderRadius: '50%',
    backgroundColor: '#ff6b6b',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(255,107,107,0.3)',
    animation: 'pulse 2s ease-in-out infinite',
  },
  scoreNumber: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: 'white',
  },
  scoreLabel: {
    fontSize: '18px',
    color: 'white',
  },
  scoreExplanation: {
    flex: 1,
    minWidth: '250px',
  },
  scoreBreakdown: {
    marginTop: '12px',
    padding: '12px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    fontSize: '14px',
    lineHeight: '1.8',
  },
  tooltipButton: {
    marginTop: '12px',
    padding: '8px 16px',
    backgroundColor: '#2196f3',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.2s ease',
  },
  tooltip: {
    marginTop: '12px',
    padding: '12px',
    backgroundColor: '#fff3cd',
    border: '1px solid #ffc107',
    borderRadius: '6px',
    fontSize: '14px',
    lineHeight: '1.6',
    animation: 'fadeIn 0.3s ease-in',
  },
  toggleLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '16px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
  },
  infoText: {
    marginTop: '12px',
    fontSize: '14px',
    color: '#666',
    lineHeight: '1.5',
  },
  infoButton: {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    padding: '4px',
  },
  itemList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  item: {
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  itemDetail: {
    fontSize: '14px',
    color: '#666',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '12px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  simulatedBadge: {
    marginTop: '8px',
    display: 'inline-block',
    padding: '4px 8px',
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  blockedNotice: {
    padding: '12px',
    backgroundColor: '#c8e6c9',
    color: '#2e7d32',
    borderRadius: '8px',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  fingerprintGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '12px',
  },
  fingerprintItem: {
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    fontSize: '14px',
    lineHeight: '1.6',
  },
  chart: {
    marginTop: '16px',
  },
  attackGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
  },
  attackCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    border: '2px solid transparent',
  },
  attackHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
    gap: '12px',
  },
  attackName: {
    fontSize: '18px',
    color: '#1a237e',
    margin: 0,
    flex: 1,
  },
  attackDescription: {
    fontSize: '14px',
    color: '#555',
    lineHeight: '1.6',
    marginBottom: '12px',
  },
  clickPrompt: {
    fontSize: '13px',
    color: '#2196f3',
    fontWeight: '500',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
    animation: 'fadeIn 0.3s ease-in',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '32px',
    maxWidth: '700px',
    maxHeight: '80vh',
    overflow: 'auto',
    position: 'relative',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  },
  closeButton: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#666',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'background-color 0.2s ease',
  },
  modalTitle: {
    fontSize: '28px',
    color: '#1a237e',
    marginTop: 0,
    marginBottom: '16px',
    paddingRight: '40px',
  },
  modalSection: {
    marginTop: '24px',
  },
  modalSectionTitle: {
    fontSize: '18px',
    color: '#1a237e',
    marginBottom: '12px',
  },
  exampleBox: {
    backgroundColor: '#fff3cd',
    border: '1px solid #ffc107',
    borderRadius: '8px',
    padding: '16px',
    fontSize: '14px',
    lineHeight: '1.7',
    fontStyle: 'italic',
  },
  preventionList: {
    margin: 0,
    paddingLeft: '20px',
    lineHeight: '2',
  },
  preventionItem: {
    fontSize: '14px',
    color: '#333',
    marginBottom: '8px',
  },
  questionTitle: {
    fontSize: '18px',
    color: '#1a237e',
    marginTop: 0,
    marginBottom: '16px',
    lineHeight: '1.5',
  },
  optionsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  optionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    border: '2px solid #e0e0e0',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontSize: '15px',
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196f3',
  },
  correctOption: {
    backgroundColor: '#c8e6c9',
    borderColor: '#4caf50',
  },
  incorrectOption: {
    backgroundColor: '#ffcdd2',
    borderColor: '#f44336',
  },
  radioInput: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  resultIcon: {
    marginLeft: 'auto',
    fontSize: '20px',
    fontWeight: 'bold',
  },
  explanation: {
    marginTop: '16px',
    padding: '16px',
    backgroundColor: '#e8f5e9',
    border: '1px solid #4caf50',
    borderRadius: '8px',
    fontSize: '14px',
    lineHeight: '1.6',
  },
  submitButton: {
    padding: '14px 32px',
    backgroundColor: '#1a237e',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
};

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }

  button:hover:not(:disabled) {
    opacity: 0.9;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .attackCard:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    border-color: #2196f3;
  }

  .closeButton:hover {
    background-color: #f5f5f5;
  }

  .optionLabel:hover:not(:has(input:disabled)) {
    border-color: #2196f3;
    transform: translateX(4px);
  }
`;
document.head.appendChild(styleSheet);