import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, RotateCcw, Users, ArrowLeft, Linkedin, Github, Globe } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/public/Navbar';
import ContactAndFooter from '../components/public/ContactAndFooter';
import MemberAvatar from '../components/common/MemberAvatar';

export default function MembersDirectoryPage() {
  const [settings, setSettings] = useState(null);
  const [members, setMembers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterOptions, setFilterOptions] = useState({
    years: [],
    domains: [],
    designations: [],
  });

  const [search, setSearch] = useState('');
  const [year, setYear] = useState('All');
  const [domain, setDomain] = useState('All');
  const [designation, setDesignation] = useState('All');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/bootstrap')
      .then((res) => {
        if (res.data.success) setSettings(res.data.data.settings);
      })
      .catch(() => {});
  }, []);

  const fetchMembers = useCallback(
    async (targetPage = 1, append = false) => {
      setLoading(true);
      try {
        const { data } = await api.get('/public/members', {
          params: {
            page: targetPage,
            limit: 16,
            search: search.trim() || undefined,
            year: year !== 'All' ? year : undefined,
            domain: domain !== 'All' ? domain : undefined,
            designation: designation !== 'All' ? designation : undefined,
            sort,
          },
        });
        if (data.success) {
          setMembers((prev) => (append ? [...prev, ...data.items] : data.items));
          setTotal(data.total);
          setPage(data.page);
          setTotalPages(data.totalPages || 1);
          if (data.filters) setFilterOptions(data.filters);
        }
      } catch (err) {
        console.error('Failed to fetch members:', err);
      } finally {
        setLoading(false);
      }
    },
    [search, year, domain, designation, sort]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMembers(1, false);
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchMembers]);

  const resetFilters = () => {
    setSearch('');
    setYear('All');
    setDomain('All');
    setDesignation('All');
    setSort('newest');
  };

  const hasActiveFilters =
    search.trim() !== '' || year !== 'All' || domain !== 'All' || designation !== 'All';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar settings={settings} />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-zinc-500 hover:text-red-700 mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-[#09090B]">
              KRIVA Member Directory
            </h1>
            <p className="text-zinc-600 mt-2 max-w-2xl">
              Explore our community across batches, technical domains, and leadership roles at KIET
              Deemed to be University.
            </p>
          </div>

          {/* Search & Combined Filters Bar */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm mb-8 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Search */}
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by member name, branch, or domain..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAFAFA] border border-zinc-300 text-sm focus:outline-none focus:border-red-700"
                  aria-label="Search members"
                />
              </div>

              {/* Year Filter (dynamic) */}
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                aria-label="Filter by batch year"
                className="px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-zinc-300 text-sm focus:outline-none focus:border-red-700"
              >
                <option value="All">All Batches / Years</option>
                {filterOptions.years.map((y) => (
                  <option key={y} value={y}>
                    Batch {y}
                  </option>
                ))}
              </select>

              {/* Domain Filter (dynamic) */}
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                aria-label="Filter by domain"
                className="px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-zinc-300 text-sm focus:outline-none focus:border-red-700"
              >
                <option value="All">All Domains</option>
                {filterOptions.domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              {/* Designation Filter (dynamic) */}
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                aria-label="Filter by designation"
                className="px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] border border-zinc-300 text-sm focus:outline-none focus:border-red-700"
              >
                <option value="All">All Designations</option>
                {filterOptions.designations.map((des) => (
                  <option key={des} value={des}>
                    {des}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100">
              <div className="text-xs font-mono text-zinc-600">
                Showing <span className="font-bold text-[#09090B]">{members.length}</span> of{' '}
                <span className="font-bold text-[#09090B]">{total}</span> member
                {total === 1 ? '' : 's'}
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort members"
                  className="px-3 py-1.5 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-xs font-medium text-zinc-700"
                >
                  <option value="newest">Sort: Newest Batch</option>
                  <option value="oldest">Sort: Oldest Batch</option>
                  <option value="name_asc">Sort: Name (A–Z)</option>
                  <option value="name_desc">Sort: Name (Z–A)</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {loading && members.length === 0 ? (
            <div className="py-20 text-center text-sm font-mono text-zinc-500">
              Loading members...
            </div>
          ) : members.length === 0 ? (
            <div className="p-14 rounded-2xl bg-white border border-dashed border-zinc-300 text-center">
              <Users className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
              <h2 className="text-lg font-display font-bold text-[#09090B]">
                No members match your filters
              </h2>
              <p className="text-sm text-zinc-500 mt-1 mb-5">
                Try adjusting your batch year, technical domain, designation, or search query.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-lg bg-[#09090B] text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {members.map((member) => (
                  <div
                    key={member._id}
                    className="p-6 rounded-2xl bg-white border border-zinc-200 hover:border-red-700/40 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <MemberAvatar
                          name={member.fullName}
                          photoUrl={member.photoUrl}
                          size="md"
                        />
                        <span className="px-2.5 py-1 rounded bg-zinc-100 text-[11px] font-mono font-semibold text-zinc-700">
                          {member.batchYear}
                        </span>
                      </div>

                      <h3 className="text-lg font-display font-bold text-[#09090B]">
                        {member.fullName}
                      </h3>
                      <p className="text-xs font-semibold text-red-700 mt-0.5">
                        {member.designation}
                      </p>
                      <p className="text-xs font-mono text-zinc-500 mt-1">{member.domain}</p>
                      {member.branch && (
                        <p className="text-[11px] text-zinc-400 mt-0.5">{member.branch}</p>
                      )}
                      {member.bio && (
                        <p className="text-xs text-zinc-600 mt-3 leading-relaxed line-clamp-3">
                          {member.bio}
                        </p>
                      )}
                    </div>

                    {(member.linkedinUrl || member.githubUrl || member.portfolioUrl) && (
                      <div className="flex items-center gap-2 pt-4 mt-4 border-t border-zinc-100">
                        {member.linkedinUrl && (
                          <a
                            href={member.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-zinc-600 hover:text-red-700"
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
                            className="p-2 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-zinc-600 hover:text-zinc-950"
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
                            className="p-2 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-zinc-600 hover:text-red-700"
                            aria-label={`${member.fullName} Portfolio`}
                          >
                            <Globe className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {page < totalPages && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fetchMembers(page + 1, true)}
                    className="px-6 py-3 rounded-lg bg-[#09090B] hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : 'Load More Members'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <ContactAndFooter settings={settings} />
    </div>
  );
}
