
import React from 'react';
import { Project, Checklist } from '../types';

interface ProjectListProps {
  projects: Project[];
  checklists: Checklist[];
}

const ProjectList: React.FC<ProjectListProps> = ({ projects, checklists }) => {
  return (
    <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Project Repository</h3>
          <p className="text-slate-500 text-sm">Manage and track material quality across departments.</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Create Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Last Run</span>
                  <p className="text-xs text-slate-600">{new Date(project.lastChecked).toLocaleDateString()}</p>
                </div>
              </div>
              <h4 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{project.name}</h4>
              {project.checklistId && (
                <div className="mt-1">
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-widest">
                    {checklists.find(c => c.id === project.checklistId)?.name || 'Custom Checklist'}
                  </span>
                </div>
              )}
              <p className="text-sm text-slate-500 mt-2 line-clamp-2 h-10">{project.description}</p>
              
              <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-4">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <img key={i} className="w-7 h-7 rounded-full border-2 border-white bg-slate-200" src={`https://picsum.photos/seed/${project.id}${i}/32/32`} alt="Team" />
                  ))}
                  <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">+2</div>
                </div>
                <div className="text-sm font-medium text-slate-600">
                  {project.reports.length} Reports
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectList;
