import { useEffect, useMemo, useState } from 'react';
import {
  Users, UserCheck, CalendarDays, Search, Plus, Download, Sparkles,
  LayoutDashboard, BriefcaseBusiness, Settings, Bell, Trash2, Pencil,
  X, ArrowUpRight
} from 'lucide-react';
import { load, save, newId } from './utils/storage';

const stages = ['Applied', 'Screening', 'Interview Scheduled', 'Selected', 'Rejected'];
const roles = ['Software Developer', 'Cloud Engineer', 'Technical Trainer', 'Testing Professional', 'DevOps Engineer', 'Other'];

const demo = [
  ['Aarav Sharma', 'aarav.sharma@example.com', 'Software Developer', '2 years', 'React, JavaScript, Node.js', 'Interview Scheduled', '2026-11-28'],
  ['Priya Verma', 'priya.verma@example.com', 'Cloud Engineer', '1 year', 'AWS, Linux, Terraform', 'Screening', '2026-11-29'],
  ['Rohan Gupta', 'rohan.gupta@example.com', 'Testing Professional', '3 years', 'Selenium, Java, API Testing', 'Applied', '2026-11-30'],
  ['Ananya Singh', 'ananya.singh@example.com', 'Technical Trainer', '4 years', 'Python, Communication, SQL', 'Selected', '2026-11-25'],
  ['Kabir Khan', 'kabir.khan@example.com', 'Cloud Engineer', 'Fresher', 'AWS, Networking, Linux', 'Rejected', '2026-11-24'],
  ['Meera Joshi', 'meera.joshi@example.com', 'DevOps Engineer', '2 years', 'Docker, GitHub Actions, Linux', 'Screening', '2026-12-01']
].map((row, i) => ({
  id: `TTG-202612-${'ABCDEFG'[i]}${i}K2P`,
  name: row[0], email: row[1], role: row[2], experience: row[3],
  skills: row[4], status: row[5], applied: row[6], phone: ''
}));

const emptyForm = {
  name: '', email: '', phone: '', role: roles[0], experience: '', skills: ''
};

export default function App() {
  const [page, setPage] = useState('Dashboard');
  const [candidates, setCandidates] = useState(() => {
    const stored = load();
    return stored.length ? stored : demo;
  });
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    save(candidates);
  }, [candidates]);

  const count = (status) => candidates.filter((candidate) => candidate.status === status).length;

  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const term = query.trim().toLowerCase();
      const matchesSearch = !term || [
        candidate.name, candidate.id, candidate.email, candidate.role, candidate.skills
      ].some((value) => (value || '').toLowerCase().includes(term));

      const matchesStatus = statusFilter === 'All statuses' || candidate.status === statusFilter;
      const matchesRole = roleFilter === 'All roles' || candidate.role === roleFilter;
      const matchesPage =
        (page !== 'Interviews' || candidate.status === 'Interview Scheduled') &&
        (page !== 'Hired' || candidate.status === 'Selected');

      return matchesSearch && matchesStatus && matchesRole && matchesPage;
    }).sort((a, b) => b.applied.localeCompare(a.applied));
  }, [candidates, query, statusFilter, roleFilter, page]);

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  function openForm(candidate = null) {
    setEditing(candidate);
    setForm(candidate ? {
      name: candidate.name,
      email: candidate.email,
      phone: candidate.phone || '',
      role: candidate.role,
      experience: candidate.experience,
      skills: candidate.skills
    } : emptyForm);
    setModalOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    const duplicate = candidates.some(
      (candidate) => candidate.email.toLowerCase() === email && candidate.id !== editing?.id
    );

    if (duplicate) {
      notify('A candidate with this email is already registered.');
      return;
    }

    if (editing) {
      setCandidates((current) => current.map((candidate) =>
        candidate.id === editing.id ? { ...candidate, ...form, email } : candidate
      ));
      notify('Candidate details updated.');
    } else {
      const candidate = {
        ...form,
        email,
        id: newId(),
        status: 'Applied',
        applied: new Date().toISOString().slice(0, 10)
      };
      setCandidates((current) => [candidate, ...current]);
      notify('Candidate registered successfully.');
    }
    setModalOpen(false);
  }

  function updateStatus(id, nextStatus) {
    setCandidates((current) => current.map((candidate) =>
      candidate.id === id ? { ...candidate, status: nextStatus } : candidate
    ));
    notify('Recruitment stage updated.');
  }

  function deleteCandidate(id) {
    if (!window.confirm('Delete this candidate record?')) return;
    setCandidates((current) => current.filter((candidate) => candidate.id !== id));
    notify('Candidate deleted.');
  }

  function exportCsv() {
    const headers = ['ID', 'Name', 'Email', 'Role', 'Experience', 'Skills', 'Status', 'Applied'];
    const rows = filteredCandidates.map((candidate) => [
      candidate.id, candidate.name, candidate.email, candidate.role,
      candidate.experience, candidate.skills, candidate.status, candidate.applied
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'talentflow-candidates.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function resetDemoData() {
    if (!window.confirm('Restore the original demo candidates? Current candidate records will be replaced.')) return;
    setCandidates(demo);
    setQuery('');
    setStatusFilter('All statuses');
    setRoleFilter('All roles');
    notify('Demo candidates restored.');
  }

  const pageDescription = {
    Dashboard: 'Here’s what’s happening with your recruitment pipeline today.',
    Candidates: 'Review, search and manage every candidate application.',
    Interviews: 'Candidates who have reached the interview stage.',
    Hired: 'Your selected candidates and successful applications.',
    Settings: 'Manage this demonstration workspace and its browser data.'
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brandicon"><Sparkles /></span>
          talent<span>flow</span>
        </div>

        <small className="label">WORKSPACE</small>
        <button type="button" className={`nav ${page === 'Dashboard' ? 'active' : ''}`} onClick={() => setPage('Dashboard')}>
          <LayoutDashboard />Dashboard
        </button>
        <button type="button" className={`nav ${page === 'Candidates' ? 'active' : ''}`} onClick={() => setPage('Candidates')}>
          <Users />Candidates <b>{candidates.length}</b>
        </button>
        <button type="button" className={`nav ${page === 'Interviews' ? 'active' : ''}`} onClick={() => setPage('Interviews')}>
          <CalendarDays />Interviews <b>{count('Interview Scheduled')}</b>
        </button>
        <button type="button" className={`nav ${page === 'Hired' ? 'active' : ''}`} onClick={() => setPage('Hired')}>
          <UserCheck />Hired <b>{count('Selected')}</b>
        </button>

        <div className="sidebottom">
          <small className="label">PREFERENCES</small>
          <button type="button" className={`nav ${page === 'Settings' ? 'active' : ''}`} onClick={() => setPage('Settings')}>
            <Settings />Settings
          </button>
          <div className="tip">
            <BriefcaseBusiness />
            <strong>Hiring made simple.</strong>
            <p>Keep every candidate and every conversation in one place.</p>
            <small>TalentFlow · ITTechGenie</small>
          </div>
          <div className="user">
            <div className="avatar dark">HR</div>
            <div><strong>HR Admin</strong><small>Recruitment Team</small></div>
          </div>
        </div>
      </aside>

      <main>
        <header>
          <div className="crumb">Workspace　/　<strong>{page}</strong></div>
          <div className="right">
            <span>● Recruitment workspace</span>
            <Bell />
            <div className="avatar dark">HR</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome">
            <div>
              <small className="label">{page.toUpperCase()} · ITTECHGENIE</small>
              <h1>{page === 'Dashboard' ? <>Good afternoon, HR team <em>✦</em></> : page}</h1>
              <p>{pageDescription[page]}</p>
            </div>
            {page !== 'Settings' && (
              <button className="primary" onClick={() => openForm()}><Plus /> Add candidate</button>
            )}
          </section>

          {page === 'Dashboard' && (
            <>
              <section className="stats">
                {[
                  ['Total candidates', candidates.length, 'All applications received', <Users />, 'blue'],
                  ['In screening', count('Screening'), 'Profiles under review', <Search />, 'purple'],
                  ['Interviews scheduled', count('Interview Scheduled'), 'Ready for next conversation', <CalendarDays />, 'orange'],
                  ['Selected', count('Selected'), 'Successful candidates', <UserCheck />, 'green']
                ].map((item) => (
                  <div className="stat" key={item[0]}>
                    <div className="stathead">{item[0]}<i className={item[4]}>{item[3]}</i></div>
                    <strong>{item[1]}</strong>
                    <small>{item[2]}</small>
                  </div>
                ))}
              </section>

              <section className="panel">
                <div className="heading">
                  <div><h2>Recruitment pipeline</h2><p>A snapshot of candidates across each hiring stage.</p></div>
                  <span className="live">● Live overview</span>
                </div>
                <div className="pipeline">
                  {stages.map((stage) => (
                    <button className="stage" onClick={() => { setPage('Candidates'); setStatusFilter(stage); }} key={stage}>
                      <span>{stage}<ArrowUpRight /></span>
                      <strong>{count(stage)}</strong>
                      <i><b style={{ width: `${candidates.length ? count(stage) / candidates.length * 100 : 0}%` }} /></i>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {page !== 'Settings' && (
            <section className="panel directory">
              <div className="heading">
                <div>
                  <h2>{page === 'Interviews' ? 'Interview schedule' : page === 'Hired' ? 'Selected candidates' : 'Candidate directory'}</h2>
                  <p>{page === 'Interviews' ? 'Review candidates awaiting or scheduled for interviews.' : page === 'Hired' ? 'Review candidates who have been selected.' : 'Manage profiles, review applications and move candidates forward.'}</p>
                </div>
                <button className="outline" onClick={exportCsv}><Download /> Export CSV</button>
              </div>

              <div className="tools">
                <label className="search">
                  <Search />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, ID, email or skill..." />
                </label>
                <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter by role">
                  <option>All roles</option>
                  {roles.map((role) => <option key={role}>{role}</option>)}
                </select>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                  <option>All statuses</option>
                  {stages.map((stage) => <option key={stage}>{stage}</option>)}
                </select>
                {(query || roleFilter !== 'All roles' || statusFilter !== 'All statuses') && (
                  <button className="clear" onClick={() => { setQuery(''); setRoleFilter('All roles'); setStatusFilter('All statuses'); }}>Clear</button>
                )}
              </div>

              <div className="tablewrap">
                <table>
                  <thead>
                    <tr><th>Candidate</th><th>Applied role</th><th>Experience</th><th>Applied date</th><th>Recruitment stage</th><th /></tr>
                  </thead>
                  <tbody>
                    {filteredCandidates.map((candidate) => (
                      <tr key={candidate.id}>
                        <td>
                          <div className="person">
                            <div className="avatar">{candidate.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
                            <div><strong>{candidate.name}</strong><small>{candidate.id}</small></div>
                          </div>
                        </td>
                        <td>{candidate.role}<small className="skills">{candidate.skills}</small></td>
                        <td>{candidate.experience}</td>
                        <td>{new Date(`${candidate.applied}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                        <td>
                          <select className={`status ${candidate.status.toLowerCase().replaceAll(' ', '-')}`} value={candidate.status} onChange={(event) => updateStatus(candidate.id, event.target.value)} aria-label={`Status for ${candidate.name}`}>
                            {stages.map((stage) => <option key={stage}>{stage}</option>)}
                          </select>
                        </td>
                        <td>
                          <div className="actions">
                            <button title="Edit candidate" aria-label={`Edit ${candidate.name}`} onClick={() => openForm(candidate)}><Pencil /></button>
                            <button title="Delete candidate" aria-label={`Delete ${candidate.name}`} onClick={() => deleteCandidate(candidate.id)}><Trash2 /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!filteredCandidates.length && (
                      <tr><td colSpan="6" className="empty">No candidates found. Try another search or filter.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="footnote">
                Showing <b>{filteredCandidates.length}</b> of <b>{candidates.length}</b> candidates
                <span>Records are saved in this browser</span>
              </div>
            </section>
          )}

          {page === 'Settings' && (
            <section className="panel settings-panel">
              <div className="heading">
                <div><h2>Workspace settings</h2><p>Manage this demonstration workspace and its browser data.</p></div>
              </div>
              <div className="setting-row">
                <div><strong>Browser storage</strong><p>Candidate records are stored in this browser using localStorage. They are not shared across devices.</p></div>
                <span className="setting-pill">Enabled</span>
              </div>
              <div className="setting-row">
                <div><strong>Demonstration data</strong><p>Restore the original synthetic candidate records for a clean project demonstration.</p></div>
                <button className="outline" onClick={resetDemoData}>Restore demo data</button>
              </div>
              <div className="setting-row">
                <div><strong>Application information</strong><p>TalentFlow · Recruitment and Applicant Tracking Portal · Version 1.0</p></div>
                <span className="setting-pill">v1.0</span>
              </div>
            </section>
          )}

          <footer>© 2026 ITTechGenie · TalentFlow Recruitment Portal <span>Built for a smarter hiring workflow</span></footer>
        </div>
      </main>

      {toast && <div className="toast" role="status">✓　{toast}</div>}

      {modalOpen && (
        <div className="backdrop" onClick={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={handleSubmit}>
            <div className="modalhead">
              <div>
                <small className="label">{editing ? 'CANDIDATE PROFILE' : 'NEW APPLICATION'}</small>
                <h2>{editing ? 'Update candidate' : 'Add a candidate'}</h2>
                <p>Enter candidate details for the recruitment portal.</p>
              </div>
              <button type="button" className="close" onClick={() => setModalOpen(false)} aria-label="Close"><X /></button>
            </div>

            <div className="formgrid">
              {[
                ['Candidate name', 'name', 'text'],
                ['Email address', 'email', 'email'],
                ['Phone number', 'phone', 'tel'],
                ['Experience', 'experience', 'text'],
                ['Skills', 'skills', 'text']
              ].map(([label, key, type]) => (
                <label className={key === 'skills' ? 'wide' : ''} key={key}>
                  {label}{key !== 'phone' && <b> *</b>}
                  <input
                    type={type}
                    required={key !== 'phone'}
                    value={form[key]}
                    onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                    placeholder={{
                      name: 'e.g. Aditi Sharma',
                      email: 'name@example.com',
                      experience: 'Fresher or 2 years',
                      skills: 'AWS, Linux, Terraform',
                      phone: '+91 98765 43210'
                    }[key]}
                  />
                </label>
              ))}
              <label className="wide">
                Applied role <b>*</b>
                <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                  {roles.map((role) => <option key={role}>{role}</option>)}
                </select>
              </label>
            </div>

            <div className="formhint"><Sparkles /> A unique application reference ID will be generated automatically.</div>
            <div className="modalactions">
              <button type="button" className="outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="primary" type="submit"><Plus />{editing ? 'Save changes' : 'Create application'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
