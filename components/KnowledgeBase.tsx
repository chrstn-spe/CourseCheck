import React, { useState } from 'react';
import { Checklist } from '../types';

interface KnowledgeBaseProps {
  checklists: Checklist[];
  onUpdateChecklists: (checklists: Checklist[]) => void;
}

const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ checklists, onUpdateChecklists }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editContent, setEditContent] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleStartEdit = (checklist: Checklist) => {
    setEditingId(checklist.id);
    setEditName(checklist.name);
    setEditContent(checklist.content);
    setDeleteConfirmId(null);
  };

  const handleSave = () => {
    if (!editName.trim()) {
      alert("Please provide a name for the checklist.");
      return;
    }
    if (editingId === 'new') {
      const newChecklist: Checklist = {
        id: Math.random().toString(36).substr(2, 9),
        name: editName,
        content: editContent,
      };
      onUpdateChecklists([...checklists, newChecklist]);
    } else {
      const updated = checklists.map(c => 
        c.id === editingId ? { ...c, name: editName, content: editContent } : c
      );
      onUpdateChecklists(updated);
    }
    setEditingId(null);
  };

  const confirmDelete = (id: string) => {
    onUpdateChecklists(checklists.filter(c => c.id !== id));
    setDeleteConfirmId(null);
  };

  const handleAddNew = () => {
    setEditingId('new');
    setEditName('');
    setEditContent('');
    setDeleteConfirmId(null);
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all checklists to defaults? This will remove all your custom checklists.")) {
      localStorage.removeItem('lumina_checklists');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">Knowledge Base</h3>
          <p className="text-slate-500 text-sm">Manage your QA standards and project-specific checklists.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="text-slate-400 hover:text-red-600 px-4 py-2 rounded-lg font-bold text-xs transition-colors flex items-center gap-2 border border-transparent hover:border-red-100"
          >
            Reset to Defaults
          </button>
          <button
            onClick={handleAddNew}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Checklist
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {editingId === 'new' && (
          <div className="bg-blue-50 p-6 rounded-xl border-2 border-blue-200 shadow-lg animate-in slide-in-from-top-4 duration-300">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-black uppercase tracking-widest text-blue-600">Creating New Checklist</h4>
                <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <input
                type="text"
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                placeholder="New Checklist Name (e.g. Project X Standards)"
              />
              <textarea
                rows={8}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                placeholder="Paste rules here (one per line)..."
              />
              <div className="flex gap-2">
                <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 transition-all">Create Checklist</button>
                <button onClick={() => setEditingId(null)} className="bg-white text-slate-600 border border-slate-200 px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {checklists.map(checklist => (
          <div key={checklist.id} className={`bg-white p-6 rounded-xl border transition-all duration-300 ${deleteConfirmId === checklist.id ? 'border-red-200 bg-red-50 shadow-inner' : 'border-slate-200 shadow-sm hover:shadow-md'}`}>
            {editingId === checklist.id ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-400">Editing Checklist</h4>
                  <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                  placeholder="Checklist Name"
                />
                <textarea
                  rows={8}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                  placeholder="Checklist Content (one rule per line recommended)"
                />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-green-700 transition-all">Save Changes</button>
                  <button onClick={() => setEditingId(null)} className="bg-white text-slate-600 border border-slate-200 px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all">Cancel</button>
                </div>
              </div>
            ) : deleteConfirmId === checklist.id ? (
              <div className="flex flex-col items-center justify-center py-4 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </div>
                <div className="text-center">
                  <h4 className="font-bold text-slate-900">Delete "{checklist.name}"?</h4>
                  <p className="text-xs text-slate-500 mt-1">This action cannot be undone.</p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => confirmDelete(checklist.id)}
                    className="bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-lg hover:bg-red-700 transition-all"
                  >
                    Yes, Delete
                  </button>
                  <button 
                    onClick={() => setDeleteConfirmId(null)}
                    className="bg-white text-slate-600 border border-slate-200 px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-start">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900">{checklist.name}</h4>
                    {checklist.isDefault && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-black uppercase">Default</span>}
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 font-mono whitespace-pre-wrap">{checklist.content}</p>
                </div>
                <div className="flex gap-2 ml-4">
                  <button onClick={() => handleStartEdit(checklist)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors bg-slate-50 rounded-lg hover:bg-blue-50">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                  </button>
                  <button onClick={() => setDeleteConfirmId(checklist.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors bg-slate-50 rounded-lg hover:bg-red-50">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeBase;
