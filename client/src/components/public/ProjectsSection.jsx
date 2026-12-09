import { useState } from 'react';
import { motion } from 'motion/react';
import { DUMMY_IMAGES, pickImage } from '../../utils/placeholders';
import { Award, Code2, Github, ExternalLink, FolderGit2 } from 'lucide-react';

export default function ProjectsSection({ projects = [] }) {
  const [filterType, setFilterType] = useState('all'); // 'all' | 'project' | 'achievement'

  const filtered = projects.filter((p) => (filterType === 'all' ? true : p.type === filterType));

  return (
    <section id="projects" className="py-20 sm:py-28 bg-[#FAFAFA] border-t border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700 mb-3">
              <span className="w-6 h-px bg-red-700" />
              <span>Innovation &amp; Impact</span>
            </div>
            <h2 data-split className="text-3xl sm:text-4xl font-display font-bold text-[#09090B]">
              Projects &amp; Achievements
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-zinc-200 shadow-sm self-start sm:self-auto">
            {[
              { id: 'all', label: 'All' },
              { id: 'project', label: 'Projects' },
              { id: 'achievement', label: 'Achievements' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterType(t.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filterType === t.id
                    ? 'bg-[#09090B] text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="relative overflow-hidden rounded-2xl min-h-[260px] flex items-center justify-center text-center p-10">
            <img src={DUMMY_IMAGES.emptyProjects} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/75 to-[#7F1D1D]/50" />
            <div className="relative text-white">
              <FolderGit2 className="w-9 h-9 text-red-400 mx-auto mb-3" />
              <h3 className="text-xl font-display font-semibold">
                {filterType === 'achievement' ? 'Achievements' : 'Projects'} coming soon
              </h3>
              <p className="text-sm text-zinc-300 mt-1 max-w-md mx-auto">
                Society projects, hackathon wins, and research milestones will be showcased here.
              </p>
            </div>
          </div>
        ) : (
          <div data-reveal-group className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <motion.article
                key={item._id}
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between rounded-2xl bg-white border border-zinc-200 hover:border-red-700/40 overflow-hidden shadow-sm hover:shadow-lg transition-all"
              >
                <div>
                  <div className="group/img h-44 overflow-hidden bg-zinc-900">
                    <img
                      src={item.imageUrl || pickImage(DUMMY_IMAGES.project, item._id || item.title)}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-semibold uppercase ${
                          item.type === 'achievement'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {item.type === 'achievement' ? (
                          <Award className="w-3.5 h-3.5" />
                        ) : (
                          <Code2 className="w-3.5 h-3.5" />
                        )}
                        {item.type}
                      </span>

                      <span className="text-xs font-mono text-zinc-500">{item.domain}</span>
                    </div>

                    <h3 className="text-xl font-display font-bold text-[#09090B] mb-2">
                      {item.title}
                    </h3>

                    {item.awardOrRecognition && (
                      <div className="mb-2.5 text-xs font-semibold text-red-700 bg-red-50/70 px-2.5 py-1 rounded inline-block">
                        {item.awardOrRecognition}
                      </div>
                    )}

                    <p className="text-[15px] text-zinc-600 leading-relaxed mb-4">
                      {item.description}
                    </p>

                    {Array.isArray(item.technologies) && item.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {item.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-[11px] font-mono rounded bg-zinc-100 text-zinc-700"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    {Array.isArray(item.contributors) && item.contributors.length > 0 && (
                      <p className="text-xs text-zinc-500">
                        <span className="font-semibold text-zinc-700">Team:</span>{' '}
                        {item.contributors.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                {(item.githubUrl || item.liveUrl) && (
                  <div className="px-6 py-4 border-t border-zinc-100 flex items-center gap-3">
                    {item.githubUrl && (
                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-[#09090B]"
                      >
                        <Github className="w-4 h-4" />
                        Source Code
                      </a>
                    )}
                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 ml-auto"
                      >
                        Live Demo
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
