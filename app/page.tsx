'use client';

import React, { useState, useEffect } from 'react';
// ... rest of the file stays the same
import React, { useState, useEffect } from 'react';
import { Home, FileText, Calendar, DollarSign, Camera, Shield, LogOut, Menu, X } from 'lucide-react';

// Logo Component
const Logo = ({ size = 'md' }) => {
  const sizes = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16' };
  return (
    <div className={`${sizes[size]} relative`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <path d="M50 15 L85 45 L85 85 L15 85 L15 45 Z" fill="url(#logoGrad)" />
        <path d="M35 50 L45 50 L45 45 L50 45 L50 50 L55 50 L55 45 L65 45 L65 55 L35 55 Z" 
              fill="white" opacity="0.9" />
        <rect x="42" y="65" width="16" height="20" fill="white" opacity="0.8" />
      </svg>
    </div>
  );
};

// Main App Component
export default function BuildInTrustApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('login');
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadProjects();
    }
  }, [currentUser]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/projects?userId=${currentUser.id}&role=${currentUser.role}`);
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
    setLoading(false);
  };

  const handleLogin = async (email, password) => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setCurrentUser(data.user);
        setView('dashboard');
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (error) {
      alert('Login error: ' + error.message);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
    setSelectedProject(null);
  };

  if (view === 'login') {
    return <LoginScreen onLogin={handleLogin} loading={loading} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Logo size="md" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Build-in-Trust</h1>
                <p className="text-sm text-gray-600">Transparent Construction Management</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {currentUser.name} ({currentUser.role})
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>

            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t pt-4">
              <div className="text-sm text-gray-600 mb-2">
                {currentUser.name} ({currentUser.role})
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg w-full"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'dashboard' && (
          <Dashboard
            user={currentUser}
            projects={projects}
            loading={loading}
            onSelectProject={(p) => { setSelectedProject(p); setView('project'); }}
            onCreateProject={() => setView('create')}
          />
        )}
        
        {view === 'project' && selectedProject && (
          <ProjectView
            user={currentUser}
            project={selectedProject}
            onBack={() => { setView('dashboard'); setSelectedProject(null); }}
          />
        )}

        {view === 'create' && (
          <CreateProject
            user={currentUser}
            onBack={() => setView('dashboard')}
            onCreate={async (project) => {
              setLoading(true);
              try {
                const response = await fetch('/api/projects', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(project)
                });
                const data = await response.json();
                if (data.success) {
                  await loadProjects();
                  setView('dashboard');
                } else {
                  alert(data.error || 'Failed to create project');
                }
              } catch (error) {
                alert('Error: ' + error.message);
              }
              setLoading(false);
            }}
          />
        )}
      </main>
    </div>
  );
}

function LoginScreen({ onLogin, loading }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="flex flex-col items-center mb-8">
          <Logo size="lg" />
          <h1 className="text-3xl font-bold text-gray-900 mt-4">Build-in-Trust</h1>
          <p className="text-gray-600 mt-2 text-center">
            Secure construction project management with escrow protection
          </p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onLogin(email, password); }} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium disabled:bg-gray-400"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm">
          <p className="font-medium mb-2">Demo Accounts:</p>
          <p className="text-gray-600">Builder: builder@example.com / demo123</p>
          <p className="text-gray-600">Client: client@example.com / demo123</p>
          <p className="text-gray-600">Adjudicator: admin@example.com / demo123</p>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ user, projects, loading, onSelectProject, onCreateProject }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {user.role === 'builder' ? 'My Projects' :
           user.role === 'client' ? 'My Builds' : 'Active Disputes'}
        </h2>
        {user.role === 'builder' && (
          <button
            onClick={onCreateProject}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            New Project
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading projects...</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map(project => (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="bg-white p-6 rounded-lg shadow hover:shadow-md cursor-pointer border"
              >
                <h3 className="font-semibold text-lg mb-2">{project.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{project.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-blue-600">
                    ${project.total_amount?.toLocaleString() || '0'}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    project.status === 'active' ? 'bg-green-100 text-green-800' :
                    project.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {project.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {projects.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg">
              <Home className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No projects yet</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ProjectView({ user, project, onBack }) {
  const [stages, setStages] = useState([]);
  const [showContract, setShowContract] = useState(false);
  const [simplifiedContract, setSimplifiedContract] = useState('');
  const [simplifying, setSimplifying] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [sentiment, setSentiment] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    loadStages();
  }, [project.id]);

  const loadStages = async () => {
    try {
      const response = await fetch(`/api/stages?projectId=${project.id}`);
      const data = await response.json();
      setStages(data.stages || []);
    } catch (error) {
      console.error('Error loading stages:', error);
    }
  };

  const handleSimplifyContract = async () => {
    setSimplifying(true);
    try {
      const response = await fetch('/api/ai/simplify-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractText: project.contract_text,
          projectId: project.id
        })
      });
      const data = await response.json();
      if (data.success) {
        setSimplifiedContract(data.simplifiedContract);
      }
    } catch (error) {
      alert('Error simplifying contract: ' + error.message);
    }
    setSimplifying(false);
  };

  const handleAnalyzeFeedback = async () => {
    if (!feedback.trim()) return;
    setAnalyzing(true);
    try {
      const response = await fetch('/api/ai/sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedbackText: feedback,
          projectId: project.id,
          userId: user.id
        })
      });
      const data = await response.json();
      if (data.success) {
        setSentiment(data.analysis);
      }
    } catch (error) {
      alert('Error analyzing sentiment: ' + error.message);
    }
    setAnalyzing(false);
  };

  return (
    <div>
      <button onClick={onBack} className="mb-6 text-blue-600 hover:text-blue-700 flex items-center gap-2">
        ← Back to Dashboard
      </button>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">{project.title}</h2>
            <p className="text-gray-600">{project.description}</p>
          </div>
          <button
            onClick={() => setShowContract(!showContract)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            <FileText className="w-4 h-4" />
            Contract
          </button>
        </div>

        {showContract && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Contract Details</h3>
              <button
                onClick={handleSimplifyContract}
                disabled={simplifying}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm disabled:bg-gray-400"
              >
                {simplifying ? 'Simplifying with AI...' : 'Simplify with AI'}
              </button>
            </div>
            <pre className="text-sm text-gray-700 whitespace-pre-wrap">
              {simplifiedContract || project.contract_text || 'No contract available'}
            </pre>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-2xl font-bold">${project.total_amount?.toLocaleString() || '0'}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Total Stages</p>
              <p className="text-2xl font-bold">{stages.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="text-lg font-bold">{project.status}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-xl font-bold mb-4">Payment Stages</h3>
        
        {stages.length === 0 ? (
          <p className="text-gray-600">No stages found for this project.</p>
        ) : (
          <div className="space-y-4">
            {stages.map((stage, idx) => (
              <div key={stage.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">Stage {idx + 1}: {stage.name}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        stage.status === 'completed' ? 'bg-green-100 text-green-800' :
                        stage.status === 'review' ? 'bg-blue-100 text-blue-800' :
                        stage.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {stage.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">${stage.amount?.toLocaleString() || '0'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {user.role === 'client' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">Provide Feedback</h3>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Share your thoughts about the project progress..."
            className="w-full border rounded-lg p-3 mb-3"
            rows="4"
          />
          <button
            onClick={handleAnalyzeFeedback}
            disabled={analyzing || !feedback.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {analyzing ? 'Analyzing...' : 'Analyze Sentiment with AI'}
          </button>

          {sentiment && (
            <div className={`mt-4 p-4 rounded-lg ${
              sentiment.sentiment === 'positive' ? 'bg-green-50 border border-green-200' :
              sentiment.sentiment === 'negative' ? 'bg-red-50 border border-red-200' :
              'bg-gray-50 border border-gray-200'
            }`}>
              <p className="font-semibold mb-1">
                Sentiment: {sentiment.sentiment?.toUpperCase()}
              </p>
              <p className="text-sm text-gray-700">{sentiment.summary}</p>
              <p className="text-xs text-gray-500 mt-2">
                Confidence: {((sentiment.confidence || 0) * 100).toFixed(0)}%
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CreateProject({ user, onBack, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [stages, setStages] = useState([{ name: '', amount: 0 }]);

  const addStage = () => setStages([...stages, { name: '', amount: 0 }]);
  
  const updateStage = (idx, field, value) => {
    const updated = [...stages];
    updated[idx][field] = field === 'amount' ? parseFloat(value) || 0 : value;
    setStages(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({
      builderId: user.id,
      clientEmail,
      title,
      description,
      stages
    });
  };

  return (
    <div>
      <button onClick={onBack} className="mb-6 text-blue-600 hover:text-blue-700">
        ← Back
      </button>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-6">Create New Project</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Project Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-lg p-3"
              rows="3"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Client Email</label>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium">Payment Stages</label>
              <button
                type="button"
                onClick={addStage}
                className="text-blue-600 text-sm hover:text-blue-700"
              >
                + Add Stage
              </button>
            </div>
            
            {stages.map((stage, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-3 mb-3">
                <input
                  type="text"
                  placeholder="Stage name"
                  value={stage.name}
                  onChange={(e) => updateStage(idx, 'name', e.target.value)}
                  className="border rounded-lg p-2"
                  required
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={stage.amount || ''}
                  onChange={(e) => updateStage(idx, 'amount', e.target.value)}
                  className="border rounded-lg p-2"
                  required
                />
              </div>
            ))}
            
            <p className="text-sm text-gray-600 mt-2">
              Total: ${stages.reduce((sum, s) => sum + s.amount, 0).toLocaleString()}
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
          >
            Create Project
          </button>
        </form>
      </div>
    </div>
  );
}