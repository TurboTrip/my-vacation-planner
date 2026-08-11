import React, { useState } from 'react';
import {
  LayoutDashboard, ListChecks, MapPin, Cpu, ClipboardList, FileText, CalendarClock,
  Plus, X, Trash2, Pencil, Menu, Coffee, UtensilsCrossed, Dumbbell, Building2,
  CheckCircle2, Circle, Clock3, AlertTriangle, ChevronDown, ChevronRight, Phone, ShieldCheck,
} from 'lucide-react';

/* ---------------- constants ---------------- */

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'tasks', label: 'Launch Tasks', icon: ListChecks },
  { key: 'locations', label: 'Locations', icon: MapPin },
  { key: 'machines', label: 'Machines', icon: Cpu },
  { key: 'sops', label: 'SOPs', icon: ClipboardList },
  { key: 'docs', label: 'Documents', icon: FileText },
  { key: 'tomorrow', label: 'Tomorrow', icon: CalendarClock },
];

const STATUS_STYLE = {
  'Not Started': 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-blue-50 text-blue-700',
  'Waiting': 'bg-amber-50 text-amber-700',
  'Completed': 'bg-emerald-50 text-emerald-700',
  'Delayed': 'bg-orange-50 text-orange-700',
  'Blocked': 'bg-red-50 text-red-700',
};
const TASK_STATUSES = Object.keys(STATUS_STYLE);

const PRIORITY_STYLE = {
  Critical: 'bg-red-50 text-red-700',
  High: 'bg-orange-50 text-orange-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-slate-100 text-slate-600',
};
const PRIORITIES = Object.keys(PRIORITY_STYLE);

const TASK_CATEGORIES = ['Company & Legal', 'Machines', 'Products & Suppliers', 'Locations', 'Marketing & Branding', 'Operations'];

const LOCATION_STATUSES = ['Active', 'Inactive', 'On Hold'];
const LOCATION_STATUS_STYLE = {
  Active: 'bg-emerald-50 text-emerald-700',
  Inactive: 'bg-slate-100 text-slate-600',
  'On Hold': 'bg-amber-50 text-amber-700',
};

const MACHINE_STATUSES = ['Ordered', 'In Transit', 'Received', 'Testing', 'Installed', 'Live'];
const MACHINE_STATUS_STYLE = {
  Ordered: 'bg-slate-100 text-slate-600',
  'In Transit': 'bg-amber-50 text-amber-700',
  Received: 'bg-blue-50 text-blue-700',
  Testing: 'bg-purple-50 text-purple-700',
  Installed: 'bg-sky-50 text-sky-700',
  Live: 'bg-emerald-50 text-emerald-700',
};
const CATEGORY_INFO = {
  '1': { label: 'Coffee', icon: Coffee, style: 'bg-amber-50 text-amber-700' },
  '2': { label: 'Meals', icon: UtensilsCrossed, style: 'bg-blue-50 text-blue-700' },
  '3': { label: 'Protein', icon: Dumbbell, style: 'bg-purple-50 text-purple-700' },
};

const DOC_TYPES = ['Supplier Agreement', 'Lease & Location Agreement', 'Government & Commercial License', 'Insurance Policy', 'Contract', 'Financial Document', 'HR & Staff Record', 'SOP & Operational Document', 'Other'];
const CONFIDENTIALITY_STYLE = {
  Public: 'bg-slate-100 text-slate-600',
  Internal: 'bg-blue-50 text-blue-700',
  Confidential: 'bg-red-50 text-red-700',
};

let idSeq = 1000;
const nextId = (prefix) => `${prefix}_${idSeq++}`;

/* ---------------- seed data ---------------- */

const seedTasks = [
  { id: 't1', title: 'Finalize Commercial Registration renewal', category: 'Company & Legal', responsible: 'Abdulaziz', deadline: '2026-08-15', priority: 'Critical', status: 'In Progress' },
  { id: 't2', title: 'Sign lease — City Centre Bahrain vending bay', category: 'Locations', responsible: 'Abdulaziz', deadline: '2026-08-12', priority: 'Critical', status: 'In Progress' },
  { id: 't3', title: 'Confirm coffee bean supplier contract', category: 'Products & Suppliers', responsible: 'Fatima', deadline: '2026-08-20', priority: 'High', status: 'Not Started' },
  { id: 't4', title: 'Install telematics on first 5 machines', category: 'Machines', responsible: 'Omar', deadline: '2026-08-18', priority: 'High', status: 'Waiting' },
  { id: 't5', title: 'Launch Instagram + brand assets', category: 'Marketing & Branding', responsible: 'Reem', deadline: '2026-08-25', priority: 'Medium', status: 'Not Started' },
  { id: 't6', title: 'Draft daily restock SOP', category: 'Operations', responsible: 'Bader', deadline: '2026-08-14', priority: 'High', status: 'Completed' },
];

const seedLocations = [
  { id: 'l1', name: 'City Centre Bahrain — Food Court', address: 'Seef, Manama', contactPerson: 'Mall Ops Desk', contactInfo: '+973 1758 0000', status: 'Active' },
  { id: 'l2', name: 'Bahrain Financial Harbour Tower', address: 'Manama', contactPerson: 'Building Facilities', contactInfo: '+973 1750 1111', status: 'On Hold' },
  { id: 'l3', name: 'University of Bahrain — Student Hub', address: 'Sakhir', contactPerson: 'Student Affairs', contactInfo: '+973 1743 2222', status: 'Active' },
];

const seedMachines = [
  { id: 'm1', serialNumber: '6721-1', model: 'Necta Kikko ES', supplier: 'VendCo Gulf', assignedLocation: 'City Centre Bahrain — Food Court', status: 'Live', categoryCode: '1' },
  { id: 'm2', serialNumber: '6721-2', model: 'Necta Kikko ES', supplier: 'VendCo Gulf', assignedLocation: 'City Centre Bahrain — Food Court', status: 'Live', categoryCode: '1' },
  { id: 'm3', serialNumber: '4410-1', model: 'FreshMeal FM200', supplier: 'Gulf Vending Supply', assignedLocation: 'University of Bahrain — Student Hub', status: 'Installed', categoryCode: '2' },
  { id: 'm4', serialNumber: '9012-1', model: 'ProteinBox PB50', supplier: 'FitFuel Vending', assignedLocation: 'Unassigned', status: 'In Transit', categoryCode: '3' },
];

const seedSops = [
  { id: 's1', title: 'Daily Machine Restock', category: 'Operations', purpose: 'Ensure every live machine is fully stocked and cleaned each morning.', responsible: 'Field Restock Lead', steps: '1. Check the app for low-stock alerts\n2. Load the van with required SKUs\n3. Visit each location on the route\n4. Restock, wipe down, test the payment terminal\n5. Log the restock in the app' },
  { id: 's2', title: 'New Machine Installation', category: 'Machines', purpose: 'Standardize install and go-live checks for a new machine.', responsible: 'Telematics & IoT Engineer', steps: '1. Confirm power and network at the site\n2. Mount and level the machine\n3. Connect the telematics module\n4. Run a test vend and card payment\n5. Update the machine status to Live' },
];

const seedDocs = [
  { id: 'd1', name: 'Commercial Registration Certificate', type: 'Government & Commercial License', party: 'Ministry of Industry & Commerce', confidentiality: 'Internal', expiryDate: '2027-01-15' },
  { id: 'd2', name: 'City Centre Bahrain Lease Agreement', type: 'Lease & Location Agreement', party: 'Bahrain Mall Co.', confidentiality: 'Confidential', expiryDate: '2028-08-01' },
  { id: 'd3', name: 'Coffee Bean Supply Contract', type: 'Supplier Agreement', party: 'Gulf Roasters WLL', confidentiality: 'Confidential', expiryDate: '2027-03-01' },
];

const seedTomorrow = [
  { id: 'h1', title: 'Call landlord re: lease signature', importance: 'High', completed: false },
  { id: 'h2', title: 'Restock route: City Centre + Financial Harbour', importance: 'High', completed: false },
  { id: 'h3', title: "Review Reem's Instagram draft posts", importance: 'Medium', completed: true },
];

/* ---------------- small shared UI ---------------- */

function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, style }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${style}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xl font-bold text-slate-900 leading-tight">{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  );
}

function ModalShell({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
      <div className={`bg-white rounded-2xl shadow-xl w-full ${wide ? 'max-w-xl' : 'max-w-md'} max-h-[85vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5 space-y-3 text-center">
        <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-500">{message}</p>
        <div className="flex gap-2 pt-2">
          <button onClick={onCancel} className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-500">Delete</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-slate-500 mb-1">{label}</span>
      {children}
    </label>
  );
}

const inputCls = 'w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

/* ---------------- entity modals ---------------- */

function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState(task || { title: '', category: TASK_CATEGORIES[0], responsible: '', deadline: '', priority: 'Medium', status: 'Not Started' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <ModalShell title={task ? 'Edit Launch Task' : 'New Launch Task'} onClose={onClose}>
      <Field label="Title"><input className={inputCls} value={form.title} onChange={set('title')} placeholder="e.g. Sign lease for new location" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <select className={inputCls} value={form.category} onChange={set('category')}>
            {TASK_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Responsible"><input className={inputCls} value={form.responsible} onChange={set('responsible')} placeholder="Name" /></Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Deadline"><input type="date" className={inputCls} value={form.deadline} onChange={set('deadline')} /></Field>
        <Field label="Priority">
          <select className={inputCls} value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputCls} value={form.status} onChange={set('status')}>
            {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button onClick={() => form.title.trim() && onSave(form)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500">Save Task</button>
      </div>
    </ModalShell>
  );
}

function LocationModal({ location, onSave, onClose }) {
  const [form, setForm] = useState(location || { name: '', address: '', contactPerson: '', contactInfo: '', status: 'Active' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <ModalShell title={location ? 'Edit Location' : 'New Location'} onClose={onClose}>
      <Field label="Location name"><input className={inputCls} value={form.name} onChange={set('name')} placeholder="e.g. Seef Mall — Food Court" /></Field>
      <Field label="Address"><input className={inputCls} value={form.address} onChange={set('address')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Contact person"><input className={inputCls} value={form.contactPerson} onChange={set('contactPerson')} /></Field>
        <Field label="Contact info"><input className={inputCls} value={form.contactInfo} onChange={set('contactInfo')} /></Field>
      </div>
      <Field label="Status">
        <select className={inputCls} value={form.status} onChange={set('status')}>
          {LOCATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button onClick={() => form.name.trim() && onSave(form)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500">Save Location</button>
      </div>
    </ModalShell>
  );
}

function MachineModal({ machine, locations, onSave, onClose }) {
  const [form, setForm] = useState(machine || { serialNumber: '', model: '', supplier: '', assignedLocation: 'Unassigned', status: 'Ordered', categoryCode: '1' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <ModalShell title={machine ? 'Edit Machine' : 'New Machine'} onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Serial number"><input className={inputCls} value={form.serialNumber} onChange={set('serialNumber')} placeholder="e.g. 6721-3" /></Field>
        <Field label="Model"><input className={inputCls} value={form.model} onChange={set('model')} /></Field>
      </div>
      <Field label="Supplier"><input className={inputCls} value={form.supplier} onChange={set('supplier')} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <select className={inputCls} value={form.categoryCode} onChange={set('categoryCode')}>
            {Object.entries(CATEGORY_INFO).map(([code, info]) => <option key={code} value={code}>{info.label}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputCls} value={form.status} onChange={set('status')}>
            {MACHINE_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Assigned location">
        <select className={inputCls} value={form.assignedLocation} onChange={set('assignedLocation')}>
          <option>Unassigned</option>
          {locations.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
        </select>
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button onClick={() => form.serialNumber.trim() && onSave(form)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500">Save Machine</button>
      </div>
    </ModalShell>
  );
}

function SopModal({ sop, onSave, onClose }) {
  const [form, setForm] = useState(sop || { title: '', category: 'Operations', purpose: '', responsible: '', steps: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <ModalShell title={sop ? 'Edit SOP' : 'New SOP'} onClose={onClose} wide>
      <Field label="Title"><input className={inputCls} value={form.title} onChange={set('title')} placeholder="e.g. Weekly Cash Reconciliation" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Category"><input className={inputCls} value={form.category} onChange={set('category')} /></Field>
        <Field label="Responsible role"><input className={inputCls} value={form.responsible} onChange={set('responsible')} /></Field>
      </div>
      <Field label="Purpose"><textarea className={inputCls} rows={2} value={form.purpose} onChange={set('purpose')} /></Field>
      <Field label="Steps (one per line)"><textarea className={inputCls} rows={5} value={form.steps} onChange={set('steps')} /></Field>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button onClick={() => form.title.trim() && onSave(form)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500">Save SOP</button>
      </div>
    </ModalShell>
  );
}

function DocModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', type: DOC_TYPES[0], party: '', confidentiality: 'Internal', expiryDate: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <ModalShell title="New Document Record" onClose={onClose}>
      <Field label="Document name"><input className={inputCls} value={form.name} onChange={set('name')} placeholder="e.g. Insurance Policy 2026" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <select className={inputCls} value={form.type} onChange={set('type')}>
            {DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Party"><input className={inputCls} value={form.party} onChange={set('party')} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Confidentiality">
          <select className={inputCls} value={form.confidentiality} onChange={set('confidentiality')}>
            {Object.keys(CONFIDENTIALITY_STYLE).map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Expiry date (optional)"><input type="date" className={inputCls} value={form.expiryDate} onChange={set('expiryDate')} /></Field>
      </div>
      <p className="text-xs text-slate-400">This preview tracks document metadata only — file attachments aren't wired up here.</p>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
        <button onClick={() => form.name.trim() && onSave(form)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500">Save Document</button>
      </div>
    </ModalShell>
  );
}

/* ---------------- views ---------------- */

function DashboardView({ tasks, locations, machines, setActiveTab }) {
  const critical = tasks.filter((t) => t.priority === 'Critical' && t.status !== 'Completed');
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const liveMachines = machines.filter((m) => m.status === 'Live').length;
  const activeLocations = locations.filter((l) => l.status === 'Active').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ListChecks} label={`of ${tasks.length} tasks done`} value={completedCount} style="bg-blue-50 text-blue-600" />
        <StatCard icon={AlertTriangle} label="critical tasks open" value={critical.length} style="bg-red-50 text-red-600" />
        <StatCard icon={MapPin} label="active locations" value={activeLocations} style="bg-emerald-50 text-emerald-600" />
        <StatCard icon={Cpu} label="machines live" value={liveMachines} style="bg-purple-50 text-purple-600" />
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">Critical tasks needing attention</h3>
          <button onClick={() => setActiveTab('tasks')} className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
            View all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {critical.length === 0 && <div className="p-5 text-sm text-slate-400">No open critical tasks — nice work.</div>}
          {critical.map((t) => (
            <div key={t.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-800">{t.title}</div>
                <div className="text-xs text-slate-400">{t.category} · {t.responsible} · due {t.deadline}</div>
              </div>
              <Badge className={STATUS_STYLE[t.status]}>{t.status}</Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {TABS.filter((t) => !['dashboard', 'tomorrow'].includes(t.key)).map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-sm hover:border-blue-300 hover:shadow-md transition text-left">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center"><t.icon className="w-4.5 h-4.5" /></div>
            <div>
              <div className="text-sm font-semibold text-slate-800">{t.label}</div>
              <div className="text-xs text-slate-400">Open {t.label.toLowerCase()}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ title, count, onAdd, addLabel }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold text-slate-900">{title} <span className="text-slate-400 font-normal text-sm">({count})</span></h2>
      <button onClick={onAdd} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500">
        <Plus className="w-4 h-4" /> {addLabel}
      </button>
    </div>
  );
}

function TasksView({ tasks, onAdd, onEdit, onDelete, onToggle }) {
  return (
    <div className="space-y-4">
      <SectionHeader title="Launch Tasks" count={tasks.length} onAdd={onAdd} addLabel="Add Task" />
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
        {tasks.map((t) => (
          <div key={t.id} className="px-5 py-3 flex items-center gap-3">
            <button onClick={() => onToggle(t.id)} className="text-slate-300 hover:text-emerald-500 shrink-0">
              {t.status === 'Completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5" />}
            </button>
            <div className="flex-1 min-w-0">
              <div className={`text-sm font-semibold truncate ${t.status === 'Completed' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{t.title}</div>
              <div className="text-xs text-slate-400 truncate">{t.category} · {t.responsible} · due {t.deadline}</div>
            </div>
            <Badge className={PRIORITY_STYLE[t.priority]}>{t.priority}</Badge>
            <Badge className={STATUS_STYLE[t.status]}>{t.status}</Badge>
            <button onClick={() => onEdit(t)} className="text-slate-300 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
            <button onClick={() => onDelete(t.id)} className="text-slate-300 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        {tasks.length === 0 && <div className="p-6 text-sm text-slate-400 text-center">No tasks yet.</div>}
      </div>
    </div>
  );
}

function LocationsView({ locations, machines, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-4">
      <SectionHeader title="Locations" count={locations.length} onAdd={onAdd} addLabel="Add Location" />
      <div className="grid sm:grid-cols-2 gap-4">
        {locations.map((l) => {
          const count = machines.filter((m) => m.assignedLocation === l.name).length;
          return (
            <div key={l.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Building2 className="w-4.5 h-4.5" /></div>
                <Badge className={LOCATION_STATUS_STYLE[l.status]}>{l.status}</Badge>
              </div>
              <div className="text-sm font-bold text-slate-900">{l.name}</div>
              <div className="text-xs text-slate-500">{l.address}</div>
              <div className="text-xs text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3" /> {l.contactPerson} · {l.contactInfo}</div>
              <div className="text-xs text-slate-400">{count} machine{count === 1 ? '' : 's'} here</div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => onEdit(l)} className="flex-1 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">Edit</button>
                <button onClick={() => onDelete(l.id)} className="flex-1 py-1.5 rounded-lg border border-red-100 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
              </div>
            </div>
          );
        })}
        {locations.length === 0 && <div className="p-6 text-sm text-slate-400 text-center col-span-2">No locations yet.</div>}
      </div>
    </div>
  );
}

function MachinesView({ machines, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-4">
      <SectionHeader title="Machines" count={machines.length} onAdd={onAdd} addLabel="Add Machine" />
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
        {machines.map((m) => {
          const cat = CATEGORY_INFO[m.categoryCode];
          return (
            <div key={m.id} className="px-5 py-3 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cat.style}`}><cat.icon className="w-4.5 h-4.5" /></div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-800">{m.model} <span className="text-slate-400 font-normal">· {m.serialNumber}</span></div>
                <div className="text-xs text-slate-400 truncate">{m.supplier} · {m.assignedLocation}</div>
              </div>
              <Badge className={cat.style}>{cat.label}</Badge>
              <Badge className={MACHINE_STATUS_STYLE[m.status]}>{m.status}</Badge>
              <button onClick={() => onEdit(m)} className="text-slate-300 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => onDelete(m.id)} className="text-slate-300 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          );
        })}
        {machines.length === 0 && <div className="p-6 text-sm text-slate-400 text-center">No machines yet.</div>}
      </div>
    </div>
  );
}

function SopsView({ sops, onAdd, onEdit, onDelete }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-4">
      <SectionHeader title="SOPs" count={sops.length} onAdd={onAdd} addLabel="Add SOP" />
      <div className="space-y-3">
        {sops.map((s) => (
          <div key={s.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <button onClick={() => setOpen(open === s.id ? null : s.id)} className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left">
              <div>
                <div className="text-sm font-bold text-slate-900">{s.title}</div>
                <div className="text-xs text-slate-400">{s.category} · {s.responsible}</div>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open === s.id ? 'rotate-180' : ''}`} />
            </button>
            {open === s.id && (
              <div className="px-5 pb-4 space-y-2 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">{s.purpose}</p>
                <pre className="text-xs text-slate-600 whitespace-pre-wrap font-sans bg-slate-50 rounded-xl p-3">{s.steps}</pre>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => onEdit(s)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">Edit</button>
                  <button onClick={() => onDelete(s.id)} className="px-3 py-1.5 rounded-lg border border-red-100 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {sops.length === 0 && <div className="p-6 text-sm text-slate-400 text-center bg-white border border-slate-200 rounded-2xl">No SOPs yet.</div>}
      </div>
    </div>
  );
}

function docExpiryLabel(expiryDate) {
  if (!expiryDate) return { label: 'No expiry', style: 'bg-slate-100 text-slate-500' };
  const days = Math.ceil((new Date(expiryDate) - new Date()) / 86400000);
  if (days < 0) return { label: `Expired ${Math.abs(days)}d ago`, style: 'bg-red-50 text-red-700' };
  if (days <= 30) return { label: `Expiring in ${days}d`, style: 'bg-amber-50 text-amber-700' };
  return { label: `Active (${days}d left)`, style: 'bg-emerald-50 text-emerald-700' };
}

function DocsView({ docs, onAdd, onDelete }) {
  return (
    <div className="space-y-4">
      <SectionHeader title="Documents" count={docs.length} onAdd={onAdd} addLabel="Add Document" />
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
        {docs.map((d) => {
          const exp = docExpiryLabel(d.expiryDate);
          return (
            <div key={d.id} className="px-5 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0"><FileText className="w-4.5 h-4.5" /></div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-800 truncate">{d.name}</div>
                <div className="text-xs text-slate-400 truncate">{d.type} · {d.party}</div>
              </div>
              <Badge className={CONFIDENTIALITY_STYLE[d.confidentiality]}>
                {d.confidentiality === 'Confidential' && <ShieldCheck className="w-3 h-3 mr-1" />}{d.confidentiality}
              </Badge>
              <Badge className={exp.style}>{exp.label}</Badge>
              <button onClick={() => onDelete(d.id)} className="text-slate-300 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          );
        })}
        {docs.length === 0 && <div className="p-6 text-sm text-slate-400 text-center">No documents yet.</div>}
      </div>
    </div>
  );
}

function TomorrowView({ items, onAdd, onToggle, onDelete }) {
  const [text, setText] = useState('');
  const submit = () => {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText('');
  };
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-900">Tomorrow's Handoff <span className="text-slate-400 font-normal text-sm">({items.length})</span></h2>
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 flex gap-2">
        <input className={inputCls} placeholder="Add something for tomorrow…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <button onClick={submit} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 shrink-0">Add</button>
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
        {items.map((i) => (
          <div key={i.id} className="px-5 py-3 flex items-center gap-3">
            <button onClick={() => onToggle(i.id)} className="text-slate-300 hover:text-emerald-500 shrink-0">
              {i.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5" />}
            </button>
            <div className={`flex-1 text-sm ${i.completed ? 'text-slate-400 line-through' : 'text-slate-800 font-medium'}`}>{i.title}</div>
            <Badge className={i.importance === 'High' ? 'bg-red-50 text-red-700' : i.importance === 'Medium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}>{i.importance}</Badge>
            <button onClick={() => onDelete(i.id)} className="text-slate-300 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        {items.length === 0 && <div className="p-6 text-sm text-slate-400 text-center">Nothing queued for tomorrow.</div>}
      </div>
    </div>
  );
}

/* ---------------- app shell ---------------- */

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [tasks, setTasks] = useState(seedTasks);
  const [locations, setLocations] = useState(seedLocations);
  const [machines, setMachines] = useState(seedMachines);
  const [sops, setSops] = useState(seedSops);
  const [docs, setDocs] = useState(seedDocs);
  const [tomorrow, setTomorrow] = useState(seedTomorrow);

  const [taskModal, setTaskModal] = useState(null);
  const [locationModal, setLocationModal] = useState(null);
  const [machineModal, setMachineModal] = useState(null);
  const [sopModal, setSopModal] = useState(null);
  const [docModal, setDocModal] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [toasts, setToasts] = useState([]);

  const toast = (message) => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, message }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 2600);
  };

  const askDelete = (title, message, onYes) => setConfirm({ title, message, onYes });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-5 py-5 border-b border-slate-100">
          <div className="text-base font-extrabold text-slate-900">Station Brands</div>
          <div className="text-xs text-slate-400">Operations OS · Preview</div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => { setActiveTab(t.key); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === t.key ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <t.icon className="w-4.5 h-4.5" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">AM</div>
          <div>
            <div className="text-xs font-bold text-slate-800">Abdulaziz</div>
            <div className="text-[11px] text-slate-400">Operations Lead & Co-Founder</div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-slate-500" onClick={() => setMobileOpen(true)}><Menu className="w-5 h-5" /></button>
            <h1 className="font-bold text-slate-900">{TABS.find((t) => t.key === activeTab)?.label}</h1>
          </div>
          <div className="text-xs text-slate-400 hidden sm:block">Preview mode — edits here aren't saved</div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && <DashboardView tasks={tasks} locations={locations} machines={machines} setActiveTab={setActiveTab} />}
          {activeTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              onAdd={() => setTaskModal('new')}
              onEdit={(t) => setTaskModal(t)}
              onToggle={(id) => setTasks((p) => p.map((t) => t.id === id ? { ...t, status: t.status === 'Completed' ? 'In Progress' : 'Completed' } : t))}
              onDelete={(id) => askDelete('Delete task?', 'This removes it from the launch checklist.', () => { setTasks((p) => p.filter((t) => t.id !== id)); toast('Task removed'); })}
            />
          )}
          {activeTab === 'locations' && (
            <LocationsView
              locations={locations}
              machines={machines}
              onAdd={() => setLocationModal('new')}
              onEdit={(l) => setLocationModal(l)}
              onDelete={(id) => askDelete('Delete location?', 'Machines assigned here will keep their label but lose the link.', () => { setLocations((p) => p.filter((l) => l.id !== id)); toast('Location removed'); })}
            />
          )}
          {activeTab === 'machines' && (
            <MachinesView
              machines={machines}
              onAdd={() => setMachineModal('new')}
              onEdit={(m) => setMachineModal(m)}
              onDelete={(id) => askDelete('Delete machine?', 'This removes it from the registry.', () => { setMachines((p) => p.filter((m) => m.id !== id)); toast('Machine removed'); })}
            />
          )}
          {activeTab === 'sops' && (
            <SopsView
              sops={sops}
              onAdd={() => setSopModal('new')}
              onEdit={(s) => setSopModal(s)}
              onDelete={(id) => askDelete('Delete SOP?', 'This removes the procedure record.', () => { setSops((p) => p.filter((s) => s.id !== id)); toast('SOP removed'); })}
            />
          )}
          {activeTab === 'docs' && (
            <DocsView
              docs={docs}
              onAdd={() => setDocModal(true)}
              onDelete={(id) => askDelete('Delete document record?', 'This removes it from the library.', () => { setDocs((p) => p.filter((d) => d.id !== id)); toast('Document removed'); })}
            />
          )}
          {activeTab === 'tomorrow' && (
            <TomorrowView
              items={tomorrow}
              onAdd={(title) => setTomorrow((p) => [{ id: nextId('h'), title, importance: 'Medium', completed: false }, ...p])}
              onToggle={(id) => setTomorrow((p) => p.map((i) => i.id === id ? { ...i, completed: !i.completed } : i))}
              onDelete={(id) => setTomorrow((p) => p.filter((i) => i.id !== id))}
            />
          )}
        </main>
      </div>

      {taskModal && (
        <TaskModal
          task={taskModal === 'new' ? null : taskModal}
          onClose={() => setTaskModal(null)}
          onSave={(data) => {
            if (taskModal === 'new') { setTasks((p) => [{ ...data, id: nextId('t') }, ...p]); toast('Task created'); }
            else { setTasks((p) => p.map((t) => t.id === taskModal.id ? { ...t, ...data } : t)); toast('Task updated'); }
            setTaskModal(null);
          }}
        />
      )}

      {locationModal && (
        <LocationModal
          location={locationModal === 'new' ? null : locationModal}
          onClose={() => setLocationModal(null)}
          onSave={(data) => {
            if (locationModal === 'new') { setLocations((p) => [{ ...data, id: nextId('l') }, ...p]); toast('Location added'); }
            else { setLocations((p) => p.map((l) => l.id === locationModal.id ? { ...l, ...data } : l)); toast('Location updated'); }
            setLocationModal(null);
          }}
        />
      )}

      {machineModal && (
        <MachineModal
          machine={machineModal === 'new' ? null : machineModal}
          locations={locations}
          onClose={() => setMachineModal(null)}
          onSave={(data) => {
            if (machineModal === 'new') { setMachines((p) => [{ ...data, id: nextId('m') }, ...p]); toast('Machine added'); }
            else { setMachines((p) => p.map((m) => m.id === machineModal.id ? { ...m, ...data } : m)); toast('Machine updated'); }
            setMachineModal(null);
          }}
        />
      )}

      {sopModal && (
        <SopModal
          sop={sopModal === 'new' ? null : sopModal}
          onClose={() => setSopModal(null)}
          onSave={(data) => {
            if (sopModal === 'new') { setSops((p) => [{ ...data, id: nextId('s') }, ...p]); toast('SOP created'); }
            else { setSops((p) => p.map((s) => s.id === sopModal.id ? { ...s, ...data } : s)); toast('SOP updated'); }
            setSopModal(null);
          }}
        />
      )}

      {docModal && (
        <DocModal
          onClose={() => setDocModal(false)}
          onSave={(data) => { setDocs((p) => [{ ...data, id: nextId('d') }, ...p]); toast('Document added'); setDocModal(false); }}
        />
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { confirm.onYes(); setConfirm(null); }}
        />
      )}

      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className="bg-slate-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg">{t.message}</div>
        ))}
      </div>
    </div>
  );
}
