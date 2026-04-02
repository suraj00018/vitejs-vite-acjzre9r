import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Book,
  Atom,
  Beaker,
  Calculator,
  Folder as FolderIcon,
  Plus,
  FileText,
  Trash2,
  Edit3,
  ChevronLeft,
  Save,
  Search,
  X,
  Lock,
  Unlock,
  Image as ImageIcon,
  Mail,
} from 'lucide-react';

// --- Initial Dummy Data ---
const initialFolders = [
  { id: 'f-phys', name: 'Physics Notes', type: 'core', icon: 'atom' },
  { id: 'f-chem', name: 'Chemistry Notes', type: 'core', icon: 'beaker' },
  { id: 'f-math', name: 'Maths Formulas', type: 'core', icon: 'calculator' },
];

const initialNotes = [
  {
    id: 'n1',
    folderId: 'f-phys',
    title: 'Mechanics & Kinematics',
    content:
      '1. Equations of Motion:\n   v = u + at\n   s = ut + 1/2 at²\n   v² = u² + 2as\n\n2. Projectile Motion:\n   Time of flight, T = (2u sin θ)/g\n   Max Height, H = (u² sin² θ)/2g\n   Range, R = (u² sin 2θ)/g\n\n3. Work, Energy, Power:\n   W = F.s = Fs cos θ\n   K.E = 1/2 mv² = p²/2m\n   P = dW/dt = F.v',
  },
  {
    id: 'n2',
    folderId: 'f-phys',
    title: 'Electromagnetism Formulas',
    content:
      "1. Electrostatics:\n   Coulomb's Law: F = (1/4πε₀) * (q₁q₂/r²)\n   Electric Field: E = F/q\n   Gauss Law: Φ = q_enclosed / ε₀\n\n2. Capacitance:\n   C = Q/V\n   Parallel Plate: C = (ε₀A)/d\n   Energy U = 1/2 CV²\n\n3. Magnetism:\n   Biot-Savart Law: dB = (μ₀/4π) * (I dl sinθ)/r²\n   Magnetic Force on charge: F = q(v × B)",
  },
  {
    id: 'n3',
    folderId: 'f-phys',
    title: 'Modern Physics',
    content:
      "1. Photoelectric Effect:\n   Einstein's Eq: hν = Φ + K.E_max\n   Work function Φ = hν₀\n\n2. De Broglie Wavelength:\n   λ = h/p = h/√(2mK)\n\n3. Bohr's Model:\n   Radius r_n = 0.529 * (n²/Z) Å\n   Energy E_n = -13.6 * (Z²/n²) eV\n\n4. Radioactivity:\n   N = N₀ e^(-λt)\n   Half-life T_1/2 = 0.693/λ",
  },
  {
    id: 'n4',
    folderId: 'f-chem',
    title: 'Physical Chemistry',
    content:
      "1. Solutions:\n   Raoult's Law: P = P₀ * X\n   Elevation of B.P: ΔTb = i * Kb * m\n   Depression of F.P: ΔTf = i * Kf * m\n   Osmotic Pressure: π = iCRT\n\n2. Electrochemistry:\n   Nernst Eq: E_cell = E₀_cell - (0.0591/n) * log₁₀(Q)\n   Faraday's 1st Law: W = ZIt\n\n3. Chemical Kinetics:\n   1st Order: k = (2.303/t) * log(a/(a-x))\n   Half-life (1st order): t_1/2 = 0.693/k",
  },
  {
    id: 'n5',
    folderId: 'f-chem',
    title: 'Organic Name Reactions',
    content:
      'IMPORTANT NAME REACTIONS (KCET):\n\n1. Wurtz Reaction:\n   2RX + 2Na (dry ether) → R-R + 2NaX\n\n2. Aldol Condensation:\n   Aldehydes/Ketones with α-hydrogen + dil. NaOH → β-hydroxy aldehyde/ketone.\n\n3. Cannizzaro Reaction:\n   Aldehydes with NO α-hydrogen + conc. NaOH → Alcohol + Carboxylic acid salt.\n\n4. Friedel-Crafts:\n   Alkylation: Benzene + R-X (anhyd. AlCl₃) → Alkylbenzene\n   Acylation: Benzene + R-COCl (anhyd. AlCl₃) → Acylbenzene\n\n5. Reimer-Tiemann:\n   Phenol + CHCl₃ + NaOH → Salicylaldehyde',
  },
  {
    id: 'n6',
    folderId: 'f-chem',
    title: 'Inorganic Chemistry',
    content:
      '1. Coordination Compounds:\n   Ligand strength (Spectrochemical series):\n   I⁻ < Br⁻ < SCN⁻ < Cl⁻ < F⁻ < OH⁻ < H₂O < NH₃ < en < CN⁻ < CO\n   Hybridization: \n   Coord No 4 → sp³ (tetrahedral) or dsp² (square planar)\n   Coord No 6 → sp³d² or d²sp³ (octahedral)\n\n2. d & f Block:\n   Magnetic moment μ = √(n(n+2)) B.M. where n = no. of unpaired electrons.\n   Lanthanoid contraction is due to poor shielding of 4f electrons.',
  },
  {
    id: 'n7',
    folderId: 'f-math',
    title: 'Calculus Tricks',
    content:
      "DIFFERENTIATION:\n   d/dx (x^n) = nx^(n-1)\n   d/dx (e^x) = e^x\n   d/dx (ln x) = 1/x\n   d/dx (sin x) = cos x\n   d/dx (tan x) = sec² x\n\nINTEGRATION:\n   ∫ x^n dx = [x^(n+1)]/(n+1) + C\n   ∫ 1/x dx = ln|x| + C\n   ∫ e^x [f(x) + f'(x)] dx = e^x * f(x) + C\n   ∫ dx / √(a² - x²) = sin⁻¹(x/a) + C\n   ∫ dx / (a² + x²) = (1/a)tan⁻¹(x/a) + C",
  },
  {
    id: 'n8',
    folderId: 'f-math',
    title: 'Coordinate Geometry 2D',
    content:
      '1. Straight Lines:\n   Slope m = (y₂-y₁)/(x₂-x₁)\n   Eq: y - y₁ = m(x - x₁)\n   Perpendicular distance from (x₁, y₁) to Ax+By+C=0: \n   d = |Ax₁ + By₁ + C| / √(A² + B²)\n\n2. Circles:\n   Standard Eq: (x-h)² + (y-k)² = r²\n   General Eq: x² + y² + 2gx + 2fy + c = 0\n   Center: (-g, -f), Radius: √(g² + f² - c)\n\n3. Conic Sections Eccentricity (e):\n   Circle: e = 0\n   Parabola: e = 1\n   Ellipse: 0 < e < 1\n   Hyperbola: e > 1',
    imageUrl: '',
  },
  {
    id: 'n9',
    folderId: 'f-math',
    title: 'Vectors & 3D Geometry',
    content:
      'VECTORS:\n   Dot Product: a . b = |a||b| cos θ\n   Cross Product: |a × b| = |a||b| sin θ\n   Projection of a on b: (a . b) / |b|\n\n3D GEOMETRY:\n   Direction Cosines: l² + m² + n² = 1\n   Angle between two lines: cos θ = |l₁l₂ + m₁m₂ + n₁n₂|\n   Shortest distance between skew lines:\n   d = |(a₂ - a₁) . (b₁ × b₂)| / |b₁ × b₂|\n   Eq of plane passing through 3 points: \n   Determinant of [x-x₁ y-y₁ z-z₁; x₂-x₁ y₂-y₁ z₂-z₁; x₃-x₁ y₃-y₁ z₃-z₁] = 0',
    imageUrl: '',
  },
];

// --- Firebase Setup ---
const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

export default function App() {
  const [folders, setFolders] = useState([]);
  const [notes, setNotes] = useState([]);
  const [activeFolderId, setActiveFolderId] = useState('f-phys');
  const [user, setUser] = useState(null);

  // Admin Auth State
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Note viewing/editing state
  const [activeNote, setActiveNote] = useState(null); // Holds the note object being viewed/edited
  const [isEditing, setIsEditing] = useState(false);

  // New Folder state
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // --- Firebase Auth & Data Fetching ---
  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    // Listen to Folders Collection
    const foldersRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'folders'
    );
    const unsubsFolders = onSnapshot(
      foldersRef,
      (snapshot) => {
        const fetchedFolders = snapshot.docs.map((doc) => doc.data());
        if (fetchedFolders.length === 0) {
          // Seed initial standard folders if DB is empty
          initialFolders.forEach((f) => setDoc(doc(foldersRef, f.id), f));
        } else {
          setFolders(fetchedFolders);
        }
      },
      console.error
    );

    // Listen to Notes Collection
    const notesRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'notes'
    );
    const unsubsNotes = onSnapshot(
      notesRef,
      (snapshot) => {
        const fetchedNotes = snapshot.docs.map((doc) => doc.data());
        if (fetchedNotes.length === 0) {
          // Seed initial dummy notes if DB is empty
          initialNotes.forEach((n) => setDoc(doc(notesRef, n.id), n));
        } else {
          setNotes(fetchedNotes);
        }
      },
      console.error
    );

    return () => {
      unsubsFolders();
      unsubsNotes();
    };
  }, [user]);

  // --- Handlers ---

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim() || !user) return;

    const newFolder = {
      id: `f-${Date.now()}`,
      name: newFolderName,
      type: 'custom',
      icon: 'folder',
    };

    // Save to Cloud Storage
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'folders', newFolder.id),
      newFolder
    );

    setNewFolderName('');
    setIsAddingFolder(false);
    setActiveFolderId(newFolder.id);
    setActiveNote(null);
  };

  const handleDeleteFolder = async (folderId, e) => {
    e.stopPropagation();
    if (!user) return;

    // Delete folder from Cloud Storage
    await deleteDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'folders', folderId)
    );

    // Delete all notes inside this folder from Cloud Storage
    const notesToDelete = notes.filter((n) => n.folderId === folderId);
    notesToDelete.forEach(async (n) => {
      await deleteDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'notes', n.id)
      );
    });

    if (activeFolderId === folderId) {
      setActiveFolderId('f-phys'); // fallback to physics
      setActiveNote(null);
    }
  };

  const handleCreateNote = async () => {
    if (!user) return;

    const newNote = {
      id: `n-${Date.now()}`,
      folderId: activeFolderId,
      title: 'Untitled Note',
      content: '',
      imageUrl: '', // New image URL field
    };

    // Save new blank note to Cloud Storage
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'notes', newNote.id),
      newNote
    );

    setActiveNote(newNote);
    setIsEditing(true);
  };

  const handleSaveNote = async (updatedNote) => {
    if (!user) return;

    // Update note in Cloud Storage
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'notes', updatedNote.id),
      updatedNote
    );

    setActiveNote(updatedNote);
    setIsEditing(false);
  };

  const handleDeleteNote = async (noteId, e) => {
    if (e) e.stopPropagation();
    if (!user) return;

    // Delete from Cloud Storage
    await deleteDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'notes', noteId)
    );

    if (activeNote && activeNote.id === noteId) {
      setActiveNote(null);
    }
  };

  // --- Helpers ---

  const getIcon = (iconName, className) => {
    switch (iconName) {
      case 'atom':
        return <Atom className={className} />;
      case 'beaker':
        return <Beaker className={className} />;
      case 'calculator':
        return <Calculator className={className} />;
      default:
        return <FolderIcon className={className} />;
    }
  };

  const activeFolder = folders.find((f) => f.id === activeFolderId);
  const filteredNotes = notes
    .filter((n) => n.folderId === activeFolderId)
    .filter(
      (n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // --- Components ---

  const NoteEditor = ({ note }) => {
    const [editTitle, setEditTitle] = useState(note.title);
    const [editContent, setEditContent] = useState(note.content);
    const [insertImageUrl, setInsertImageUrl] = useState('');
    const textareaRef = useRef(null);

    const handleInsertImage = () => {
      if (!insertImageUrl) return;
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const textToInsert = `\n[IMAGE: ${insertImageUrl}]\n`;

      const newContent =
        editContent.substring(0, start) +
        textToInsert +
        editContent.substring(end);
      setEditContent(newContent);
      setInsertImageUrl('');

      // Move cursor right after the newly inserted image tag
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(
          start + textToInsert.length,
          start + textToInsert.length
        );
      }, 0);
    };

    // Custom parser to convert [IMAGE: url] tags into actual images when reading
    const renderContent = (text) => {
      if (!text) return null;
      const regex = /\[IMAGE:\s*(https?:\/\/[^\]]+)\]/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        // Add the text before the image
        if (match.index > lastIndex) {
          parts.push(
            <span key={`text-${lastIndex}`}>
              {text.slice(lastIndex, match.index)}
            </span>
          );
        }
        // Add the image
        parts.push(
          <div
            key={`img-${match.index}`}
            className="my-6 rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 flex justify-center"
          >
            <img
              src={match[1]}
              alt="Embedded Note Diagram"
              className="max-w-full max-h-[500px] object-contain"
              onError={(e) => (e.target.style.display = 'none')}
            />
          </div>
        );
        lastIndex = regex.lastIndex;
      }
      // Add any remaining text after the last image
      if (lastIndex < text.length) {
        parts.push(
          <span key={`text-${lastIndex}`}>{text.slice(lastIndex)}</span>
        );
      }
      return parts;
    };

    return (
      <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <button
            onClick={() => setActiveNote(null)}
            className="flex items-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back
          </button>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Note"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                {isEditing ? (
                  <button
                    onClick={() =>
                      handleSaveNote({
                        ...note,
                        title: editTitle,
                        content: editContent,
                        imageUrl: note.imageUrl || '',
                      })
                    }
                    className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors font-medium"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          {isEditing ? (
            <div className="max-w-3xl mx-auto space-y-4 h-full flex flex-col">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Note Title"
                className="w-full text-3xl md:text-4xl font-bold text-slate-800 placeholder:text-slate-300 border-none outline-none bg-transparent focus:ring-0 px-0 mb-2"
              />

              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2">
                <ImageIcon className="w-5 h-5 text-slate-400 ml-1" />
                <input
                  type="text"
                  value={insertImageUrl}
                  onChange={(e) => setInsertImageUrl(e.target.value)}
                  placeholder="Paste image URL here to insert at cursor..."
                  className="flex-1 bg-transparent border-none outline-none text-sm text-slate-600 placeholder:text-slate-400 focus:ring-0 px-2"
                />
                <button
                  onClick={handleInsertImage}
                  disabled={!insertImageUrl}
                  className="px-3 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 text-sm font-medium rounded-md transition-colors disabled:opacity-50"
                >
                  Insert Image
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Click anywhere in the text box below, then click "Insert Image"
                to place the photo there.
              </p>

              <textarea
                ref={textareaRef}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Start typing your notes here..."
                className="w-full flex-1 resize-none text-lg text-slate-600 leading-relaxed placeholder:text-slate-300 border-none outline-none bg-transparent focus:ring-0 px-0 mt-2 font-mono sm:font-sans"
              />
            </div>
          ) : (
            <div className="max-w-3xl mx-auto">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">
                {note.title}
              </h1>

              {/* Backward compatibility for old single images */}
              {note.imageUrl && (
                <div className="mb-8 rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 flex justify-center">
                  <img
                    src={note.imageUrl}
                    alt={note.title}
                    className="max-w-full max-h-[500px] object-contain"
                    onError={(e) => (e.target.style.display = 'none')}
                  />
                </div>
              )}

              <div className="prose prose-slate prose-lg max-w-none text-slate-700 whitespace-pre-wrap break-words">
                {editContent
                  ? renderContent(editContent)
                  : !note.imageUrl && (
                      <span className="text-slate-400 italic">
                        This note is empty. Click Edit to add content.
                      </span>
                    )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar - Folders */}
      <div className="w-72 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 hidden md:flex">
        <div className="p-6 flex items-center gap-3 text-white">
          <div className="bg-indigo-500 p-2 rounded-xl">
            <Book className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-wide">KCET Hub</h1>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-6">
          {/* Core Subjects */}
          <div>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">
              Subjects
            </h2>
            <div className="space-y-1">
              {folders
                .filter((f) => f.type === 'core')
                .map((folder) => (
                  <button
                    key={folder.id}
                    onClick={() => {
                      setActiveFolderId(folder.id);
                      setActiveNote(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      activeFolderId === folder.id
                        ? 'bg-indigo-500/10 text-indigo-400 font-medium'
                        : 'hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {getIcon(folder.icon, 'w-5 h-5')}
                    {folder.name}
                  </button>
                ))}
            </div>
          </div>

          {/* Custom Folders */}
          <div>
            <div className="flex items-center justify-between px-2 mb-3">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                My Folders
              </h2>
              {isAdmin && (
                <button
                  onClick={() => setIsAddingFolder(true)}
                  className="text-slate-400 hover:text-white transition-colors"
                  title="New Folder"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-1">
              {folders
                .filter((f) => f.type === 'custom')
                .map((folder) => (
                  <div key={folder.id} className="group flex items-center">
                    <button
                      onClick={() => {
                        setActiveFolderId(folder.id);
                        setActiveNote(null);
                      }}
                      className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                        activeFolderId === folder.id
                          ? 'bg-indigo-500/10 text-indigo-400 font-medium'
                          : 'hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {getIcon(folder.icon, 'w-5 h-5')}
                      <span className="truncate">{folder.name}</span>
                    </button>
                    {isAdmin && (
                      <button
                        onClick={(e) => handleDeleteFolder(folder.id, e)}
                        className="p-2 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

              {folders.filter((f) => f.type === 'custom').length === 0 &&
                !isAddingFolder && (
                  <p className="text-sm text-slate-600 px-2 italic">
                    No custom folders yet.
                  </p>
                )}

              {isAddingFolder && (
                <form
                  onSubmit={handleCreateFolder}
                  className="px-2 mt-2 flex items-center gap-2"
                >
                  <input
                    type="text"
                    autoFocus
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Folder name..."
                    className="flex-1 bg-slate-800 text-white text-sm rounded border border-slate-700 px-2 py-1.5 outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setIsAddingFolder(false)}
                    className="text-slate-500 hover:text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* User profile area dummy */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() =>
              isAdmin ? setIsAdmin(false) : setShowPinModal(true)
            }
            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                isAdmin ? 'bg-emerald-500' : 'bg-slate-600'
              }`}
            >
              {isAdmin ? (
                <Unlock className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-200">
                {isAdmin ? 'Admin Mode' : 'Student Mode'}
              </p>
              <p className="text-slate-500 text-xs">
                {isAdmin ? 'Editing Enabled' : 'Read-Only'}
              </p>
            </div>
          </button>

          {/* Support Email Area */}
          <div className="mt-4 pt-4 border-t border-slate-800">
            <a
              href="mailto:kcethubsupport@gmail.com"
              className="flex items-center justify-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors text-xs font-medium py-1"
            >
              <Mail className="w-3.5 h-3.5" />
              kcethubsupport@gmail.com
            </a>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {activeNote ? (
          <div className="p-4 md:p-8 h-full">
            <NoteEditor note={activeNote} />
          </div>
        ) : (
          <>
            {/* Header / Search */}
            <header className="bg-white border-b border-slate-200 p-4 md:px-8 md:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {activeFolder && (
                  <>
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                      {getIcon(activeFolder.icon, 'w-6 h-6')}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">
                      {activeFolder.name}
                    </h2>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search notes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                  />
                </div>
                {isAdmin && (
                  <button
                    onClick={handleCreateNote}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    New Note
                  </button>
                )}
              </div>
            </header>

            {/* Note Grid */}
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
              {filteredNotes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 text-slate-400">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">
                    No notes found
                  </h3>
                  <p className="text-slate-500 mb-6">
                    {searchQuery
                      ? `We couldn't find anything matching "${searchQuery}" in this folder.`
                      : "You don't have any notes in this folder yet. Start by creating a new one!"}
                  </p>
                  {!searchQuery && isAdmin && (
                    <button
                      onClick={handleCreateNote}
                      className="text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Create your first note
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {filteredNotes.map((note) => (
                    <div
                      key={note.id}
                      onClick={() => {
                        setActiveNote(note);
                        setIsEditing(false);
                      }}
                      className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 cursor-pointer transition-all flex flex-col h-56 group"
                    >
                      <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                        {note.title}
                      </h3>
                      <p className="text-slate-500 text-sm line-clamp-5 flex-1 whitespace-pre-wrap">
                        {note.content || 'Empty note...'}
                      </p>
                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          {note.imageUrl || note.content.includes('[IMAGE:') ? (
                            <ImageIcon className="w-3 h-3" />
                          ) : (
                            <FileText className="w-3 h-3" />
                          )}
                          {note.imageUrl || note.content.includes('[IMAGE:')
                            ? 'Photo Note'
                            : 'Text Note'}
                        </span>
                        {isAdmin && (
                          <button
                            onClick={(e) => handleDeleteNote(note.id, e)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </main>
          </>
        )}
      </div>

      {/* Admin PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-slate-800">
                Enter Admin PIN
              </h3>
              <button
                onClick={() => {
                  setShowPinModal(false);
                  setPinError(false);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-4">
              Admin access is required to edit.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pinInput === '@Suraj9066') {
                  setIsAdmin(true);
                  setShowPinModal(false);
                  setPinInput('');
                  setPinError(false);
                } else {
                  setPinError(true);
                }
              }}
            >
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter PIN..."
                className={`w-full px-4 py-2 bg-slate-100 border rounded-lg mb-2 outline-none transition-colors ${
                  pinError
                    ? 'border-red-500 focus:bg-white focus:border-red-500'
                    : 'border-transparent focus:bg-white focus:border-indigo-500'
                }`}
              />
              {pinError && (
                <p className="text-xs text-red-500 mb-4">
                  Incorrect PIN, please try again.
                </p>
              )}
              {!pinError && <div className="mb-4"></div>}

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinModal(false);
                    setPinError(false);
                  }}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
