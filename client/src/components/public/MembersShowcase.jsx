import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Users, ArrowRight, Linkedin, Github, Globe } from 'lucide-react';
import MemberAvatar from '../common/MemberAvatar';

export default function MembersShowcase({ members = [] }) {
  return (
    <section id="members" className="py-20 sm:py-28 bg-white border-t border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700 mb-3">
              <Users className="w-4 h-4" />
              <span>People Behind KRIVA</span>
            </div>
            <h2 data-split className="text-3xl sm:text-4xl font-display font-bold text-[#09090B]">
              Core Team &amp; Members
            </h2>
          </div>

          <Link
            to="/members"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#09090B] hover:bg-red-700 text-white text-sm font-semibold transition-colors self-start sm:self-auto"
          >
            View All Members
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {members.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#FAFAFA] border border-dashed border-zinc-300 text-center">
            <Users className="w-9 h-9 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-base font-display font-semibold text-zinc-800">
              Member directory is ready
            </h3>
            <p className="text-sm text-zinc-500 mt-1">
              Members added via the Admin Dashboard will appear here and in the searchable
              directory.
            </p>
          </div>
        ) : (
          <div data-reveal-group className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {members.map((member) => (
              <motion.div
                key={member._id}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-[#FAFAFA] border border-zinc-200 hover:border-red-700/40 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <MemberAvatar name={member.fullName} photoUrl={member.photoUrl} size="md" />
                    <span className="px-2.5 py-1 rounded-md bg-white border border-zinc-200 text-[11px] font-mono font-semibold text-zinc-700">
                      {member.batchYear}
                    </span>
                  </div>

                  <h3 className="text-xl font-display font-bold text-[#09090B] leading-snug">
                    {member.fullName}
                  </h3>
                  <p className="text-sm font-semibold text-red-700 mt-0.5">{member.designation}</p>
                  <p className="text-xs font-mono text-zinc-600 mt-1">{member.domain}</p>

                  {member.bio && (
                    <p className="text-sm text-zinc-600 mt-3 line-clamp-2 leading-relaxed">
                      {member.bio}
                    </p>
                  )}
                </div>

                {(member.linkedinUrl || member.githubUrl || member.portfolioUrl) && (
                  <div className="flex items-center gap-2 pt-4 mt-4 border-t border-zinc-200/80">
                    {member.linkedinUrl && (
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-red-700 hover:border-red-200 transition-colors"
                        aria-label={`${member.fullName} LinkedIn`}
                      >
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}
                    {member.githubUrl && (
                      <a
                        href={member.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:border-zinc-300 transition-colors"
                        aria-label={`${member.fullName} GitHub`}
                      >
                        <Github className="w-4 h-4" />
                      </a>
                    )}
                    {member.portfolioUrl && (
                      <a
                        href={member.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 hover:text-red-700 hover:border-red-200 transition-colors"
                        aria-label={`${member.fullName} Portfolio`}
                      >
                        <Globe className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
