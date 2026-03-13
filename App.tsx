
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ProjectList from './components/ProjectList';
import QAAnalyzer from './components/QAAnalyzer';
import KnowledgeBase from './components/KnowledgeBase';
import { Project, QAReport, RecommendationStatus, Checklist } from './types';
import { AVIATION_AU_RULES } from './constants';

const DEFAULT_CHECKLISTS: Checklist[] = [
  {
    id: 'c1',
    name: 'Aviation Australia Standards',
    content: AVIATION_AU_RULES,
    isDefault: true
  },
  {
    id: 'c2',
    name: 'WCAG 2.1 AAA Accessibility',
    content: '1. All images must have alt text.\n2. Contrast ratio must be at least 7:1.\n3. Keyboard navigation must be fully functional.\n4. No auto-playing media without controls.'
  }
];

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'RTO Compliance Pack',
    description: 'Review of Certificate IV in Training and Assessment learning materials.',
    lastChecked: '2024-03-15T10:00:00Z',
    checklistId: 'c1',
    reports: [
      {
        moduleName: 'TAEASS401 Plan Assessment',
        overallScore: 88,
        transferFindings: [],
        qaScores: [],
        issues: [],
        recommendation: { status: RecommendationStatus.APPROVED, comment: "High fidelity transfer." },
        timestamp: '2024-03-15T10:00:00Z'
      }
    ]
  }
];

// Helper for robust localStorage access
const getStorageItem = <T,>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return defaultValue;
    return JSON.parse(saved) as T;
  } catch (e) {
    console.error(`Error loading ${key} from localStorage:`, e);
    return defaultValue;
  }
};

const setStorageItem = <T,>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage:`, e);
  }
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'projects' | 'analyzer'>('analyzer');
  
  // Initialize state from localStorage or defaults
  const [checklists, setChecklists] = useState<Checklist[]>(() => 
    getStorageItem('lumina_checklists', DEFAULT_CHECKLISTS)
  );

  const [projects, setProjects] = useState<Project[]>(() => 
    getStorageItem('lumina_projects', DEFAULT_PROJECTS)
  );

  // Persist to localStorage on changes
  useEffect(() => {
    setStorageItem('lumina_checklists', checklists);
  }, [checklists]);

  useEffect(() => {
    setStorageItem('lumina_projects', projects);
  }, [projects]);

  const handleReportGenerated = (report: QAReport) => {
    setProjects(prev => {
      // Avoid direct mutation of the state object
      return prev.map((project, index) => {
        if (index === 0) { // Assuming we always update the first project for now
          return {
            ...project,
            reports: [...project.reports, report],
            lastChecked: report.timestamp
          };
        }
        return project;
      });
    });
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard projects={projects} />}
      {activeTab === 'projects' && <ProjectList projects={projects} checklists={checklists} />}
      {activeTab === 'analyzer' && (
        <QAAnalyzer 
          onReportGenerated={handleReportGenerated} 
          checklists={checklists} 
          onUpdateChecklists={setChecklists} 
        />
      )}
    </Layout>
  );
};

export default App;
