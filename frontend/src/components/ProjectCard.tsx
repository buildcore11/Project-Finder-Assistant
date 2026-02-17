import React from 'react';
import { Project } from '../lib/api';

interface ProjectCardProps {
    project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
    const difficultyColor: Record<string, string> = {
        Beginner: 'bg-green-100 text-green-700 border-green-200',
        Intermediate: 'bg-blue-100 text-blue-700 border-blue-200',
        Advanced: 'bg-purple-100 text-purple-700 border-purple-200'
    };

    const currentColor = difficultyColor[project.difficulty] || difficultyColor.Intermediate;

    return (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 group">
            <div className="flex justify-between items-start mb-4">
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                        {project.name}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium">by {project.owner}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${currentColor}`}>
                    {project.difficulty}
                </div>
            </div>

            {project.description && (
                <p className="text-xs text-gray-600 line-clamp-2 mb-3 leading-relaxed">
                    {project.description}
                </p>
            )}

            <div className="flex gap-4 mb-4 text-sm font-medium">
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded italic">#{project.language}</span>
                <span className="flex items-center text-amber-600">
                    ⭐ {project.stars.toLocaleString()}
                </span>
                <span className="flex items-center text-blue-600">
                    🎯 {project.match_score}% Match
                </span>
            </div>

            <div className="space-y-4 mb-6">
                <div>
                    <h4 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">What you&apos;ll learn</h4>
                    <p className="text-gray-700 text-sm leading-relaxed">{project.explanation.what_you_will_learn}</p>
                </div>
                <div>
                    <h4 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">Why it matches</h4>
                    <p className="text-gray-700 text-sm leading-relaxed">{project.explanation.why_it_matches}</p>
                </div>
                <div className="bg-amber-50 border-l-4 border-amber-300 p-3 rounded-r-md">
                    <h4 className="text-xs font-bold uppercase text-amber-700 tracking-wider mb-1">Improvement Suggestion</h4>
                    <p className="text-gray-700 text-sm italic">&quot;{project.explanation.improvement_suggestion}&quot;</p>
                </div>
            </div>

            {project.is_dead && (
                <div className="mb-4 bg-red-50 text-red-600 text-xs px-3 py-2 rounded-lg font-medium flex items-center">
                    ⚠️ Note: This repository hasn&apos;t seen activity recently.
                </div>
            )}

            <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center bg-gray-900 text-white font-bold py-3 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-gray-200"
            >
                View Repository
            </a>
        </div>
    );
};

export default ProjectCard;
