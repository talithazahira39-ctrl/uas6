// =====================
// DATA STORAGE & STATE
// =====================

// Struktur data utama
let familyTree = {
    name: "Keluarga Dharmawan",
    members: [],
    relationships: []
};

// Inisialisasi data contoh
const sampleMembers = [
    {
        id: 1,
        name: "Dharmawan",
        nickname: "Pak Wawan",
        gender: "male",
        birthDate: "1975-10-01",
        birthPlace: "Jombang",
        notes: "Ayah dari keluarga",
        isAlive: true
    },
    {
        id: 2,
        name: "Ai Sulastri",
        nickname: "Bu Tiwi",
        gender: "female",
        birthDate: "1985-10-10",
        birthPlace: "Garut",
        notes: "Ibu dari keluarga",
        isAlive: true
    },
    {
        id: 3,
        name: "Talitha Zahira Dharmawan",
        nickname: "Talitha",
        gender: "female",
        birthDate: "2006-09-03",
        birthPlace: "Jombang",
        notes: "Mahasiswa Sistem Informasi",
        isAlive: true
    }
];

const sampleRelationships = [
    { type: "spouse", member1: 1, member2: 2 },
    { type: "child", member1: 3, member2: 1 },
    { type: "child", member1: 3, member2: 2 }
];

// State aplikasi
let currentStep = 1;
let selectedMembers = new Set();
let currentFilter = 'all';
let searchQuery = '';

// =====================
// INITIALIZATION
// =====================

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    createBubbles();
});

function initializeApp() {
    // Load data dari localStorage atau gunakan sample
    const savedTree = localStorage.getItem('familyTree');
    
    if (savedTree) {
        familyTree = JSON.parse(savedTree);
        showToast('Data keluarga berhasil dimuat!', 'success');
    } else {
        // Gunakan data contoh
        familyTree.members = [...sampleMembers];
        familyTree.relationships = [...sampleRelationships];
        saveToLocalStorage();
        showToast('Data contoh dimuat. Mulai tambah anggota Anda!', 'info');
    }
    
    // Update UI
    updateStats();
    renderMembersList();
    renderTree();
    populateSelectOptions();
}

function saveToLocalStorage() {
    localStorage.setItem('familyTree', JSON.stringify(familyTree));
}

// =====================
// NAVIGATION & UI
// =====================

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update active nav link
    document.querySelector(`[href="#${sectionId}"]`).classList.add('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    // Update content based on section
    if (sectionId === 'tree') {
        renderTree();
    } else if (sectionId === 'members') {
        renderMembersList();
    }
}

function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('show');
}

// =====================
// MEMBER MANAGEMENT
// =====================

function addMember(event) {
    event.preventDefault();
    
    // Get form values
    const formData = new FormData(event.target);
    const memberData = {
        id: Date.now(), // Generate unique ID
        name: formData.get('name'),
        nickname: formData.get('nickname'),
        gender: formData.get('gender'),
        birthDate: formData.get('birthDate'),
        birthPlace: formData.get('birthPlace'),
        notes: formData.get('notes'),
        isAlive: true,
        createdAt: new Date().toISOString()
    };
    
    // Add relationships
    const fatherId = parseInt(formData.get('father'));
    const motherId = parseInt(formData.get('mother'));
    const spouseId = parseInt(formData.get('spouse'));
    
    // Add member
    familyTree.members.push(memberData);
    
    // Add relationships
    if (fatherId) {
        familyTree.relationships.push({
            type: 'child',
            member1: memberData.id,
            member2: fatherId
        });
    }
    
    if (motherId) {
        familyTree.relationships.push({
            type: 'child',
            member1: memberData.id,
            member2: motherId
        });
    }
    
    if (spouseId) {
        familyTree.relationships.push({
            type: 'spouse',
            member1: memberData.id,
            member2: spouseId
        });
    }
    
    // Save and update UI
    saveToLocalStorage();
    updateStats();
    renderMembersList();
    renderTree();
    populateSelectOptions();
    
    // Reset form
    resetForm();
    showStep(1);
    
    // Show success message
    showToast(`Anggota "${memberData.name}" berhasil ditambahkan!`, 'success');
    
    // Navigate to members list
    showSection('members');
}

function deleteMember(memberId) {
    if (confirm('Apakah Anda yakin ingin menghapus anggota ini?')) {
        // Remove member
        familyTree.members = familyTree.members.filter(m => m.id !== memberId);
        
        // Remove related relationships
        familyTree.relationships = familyTree.relationships.filter(r => 
            r.member1 !== memberId && r.member2 !== memberId
        );
        
        saveToLocalStorage();
        updateStats();
        renderMembersList();
        renderTree();
        populateSelectOptions();
        
        showToast('Anggota berhasil dihapus', 'success');
    }
}

function editMember(memberId) {
    const member = familyTree.members.find(m => m.id === memberId);
    if (!member) return;
    
    // Fill form with member data
    document.getElementById('name').value = member.name;
    document.getElementById('nickname').value = member.nickname || '';
    document.getElementById('gender').value = member.gender;
    document.getElementById('birthDate').value = member.birthDate || '';
    document.getElementById('birthPlace').value = member.birthPlace || '';
    document.getElementById('notes').value = member.notes || '';
    
    // Go to add section
    showSection('add');
    showToast('Edit data anggota', 'info');
}

// =====================
// FORM HANDLING
// =====================

function showStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Update step indicators
    document.querySelectorAll('.step').forEach((step, index) => {
        if (index + 1 === stepNumber) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
    
    // Show current step
    document.getElementById(`step${stepNumber}`).classList.add('active');
    currentStep = stepNumber;
    
    // Update preview if on step 3
    if (stepNumber === 3) {
        updatePreview();
    }
}

function nextStep() {
    if (currentStep < 3) {
        showStep(currentStep + 1);
    }
}

function prevStep() {
    if (currentStep > 1) {
        showStep(currentStep - 1);
    }
}

function resetForm() {
    document.getElementById('addMemberForm').reset();
    showStep(1);
}

function populateSelectOptions() {
    const fatherSelect = document.getElementById('father');
    const motherSelect = document.getElementById('mother');
    const spouseSelect = document.getElementById('spouse');
    
    // Clear existing options except first
    [fatherSelect, motherSelect, spouseSelect].forEach(select => {
        while (select.options.length > 1) {
            select.remove(1);
        }
    });
    
    // Add member options
    familyTree.members.forEach(member => {
        const option = document.createElement('option');
        option.value = member.id;
        option.textContent = member.name;
        
        // Filter by gender for parent selection
        if (member.gender === 'male') {
            fatherSelect.appendChild(option.cloneNode(true));
        } else if (member.gender === 'female') {
            motherSelect.appendChild(option.cloneNode(true));
        }
        
        // Add to spouse selection (opposite gender)
        spouseSelect.appendChild(option.cloneNode(true));
    });
}

function updatePreview() {
    const name = document.getElementById('name').value || '-';
    const nickname = document.getElementById('nickname').value;
    const gender = document.getElementById('gender').value;
    const fatherId = document.getElementById('father').value;
    const motherId = document.getElementById('mother').value;
    const spouseId = document.getElementById('spouse').value;
    
    // Update name
    document.getElementById('previewName').textContent = name;
    
    // Update details
    let details = [];
    if (nickname) details.push(`Panggilan: ${nickname}`);
    if (gender) details.push(`Jenis Kelamin: ${gender === 'male' ? 'Laki-laki' : 'Perempuan'}`);
    document.getElementById('previewDetails').textContent = details.join(' • ');
    
    // Update avatar
    const avatar = document.getElementById('previewAvatar');
    avatar.innerHTML = gender === 'male' ? '<i class="fas fa-male"></i>' : 
                     gender === 'female' ? '<i class="fas fa-female"></i>' : 
                     '<i class="fas fa-user"></i>';
    
    // Update relationships
    const father = fatherId ? familyTree.members.find(m => m.id === parseInt(fatherId))?.name : '-';
    const mother = motherId ? familyTree.members.find(m => m.id === parseInt(motherId))?.name : '-';
    const spouse = spouseId ? familyTree.members.find(m => m.id === parseInt(spouseId))?.name : '-';
    
    document.getElementById('previewFather').textContent = father;
    document.getElementById('previewMother').textContent = mother;
    document.getElementById('previewSpouse').textContent = spouse;
    
    // Children preview (simplified)
    document.getElementById('previewChildren').textContent = '-';
}

// =====================
// TREE VISUALIZATION
// =====================

function renderTree() {
    const container = document.getElementById('treeVisualization');
    if (!container) return;
    
    // Clear container
    container.innerHTML = '';
    
    if (familyTree.members.length === 0) {
        container.innerHTML = `
            <div class="empty-tree">
                <i class="fas fa-tree"></i>
                <h3>Belum ada anggota keluarga</h3>
                <p>Mulai dengan menambahkan anggota pertama!</p>
                <button class="btn-primary" onclick="showSection('add')">
                    <i class="fas fa-user-plus"></i> Tambah Anggota
                </button>
            </div>
        `;
        return;
    }
    
    // Find root members (those without parents)
    const rootMembers = findRootMembers();
    
    // Render tree
    if (rootMembers.length > 0) {
        renderFamilyBranch(container, rootMembers);
    } else {
        // If no clear roots, show all members in a simple list
        renderSimpleTree(container);
    }
}

function findRootMembers() {
    // Members without parents are considered roots
    const membersWithParents = new Set();
    
    familyTree.relationships.forEach(rel => {
        if (rel.type === 'child') {
            membersWithParents.add(rel.member1);
        }
    });
    
    return familyTree.members.filter(member => !membersWithParents.has(member.id));
}

function renderFamilyBranch(container, members, depth = 0) {
    const branch = document.createElement('div');
    branch.className = 'tree-branch';
    
    members.forEach(member => {
        const memberNode = createMemberNode(member);
        branch.appendChild(memberNode);
        
        // Find children
        const childrenIds = familyTree.relationships
            .filter(rel => rel.type === 'child' && rel.member2 === member.id)
            .map(rel => rel.member1);
        
        const children = familyTree.members.filter(m => childrenIds.includes(m.id));
        
        if (children.length > 0) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'children-container';
            renderFamilyBranch(childrenContainer, children, depth + 1);
            branch.appendChild(childrenContainer);
        }
    });
    
    container.appendChild(branch);
}

function createMemberNode(member) {
    const node = document.createElement('div');
    node.className = `tree-node ${member.gender}`;
    node.innerHTML = `
        <div class="node-header">
            <div class="node-avatar ${member.gender}">
                <i class="fas fa-${member.gender === 'male' ? 'male' : 'female'}"></i>
            </div>
            <div class="node-info">
                <h4>${member.name}</h4>
                <p>${member.nickname || ''}</p>
                <small>${member.birthPlace || ''}</small>
            </div>
        </div>
        <div class="node-actions">
            <button class="btn-icon" onclick="editMember(${member.id})" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-icon" onclick="viewMember(${member.id})" title="Lihat">
                <i class="fas fa-eye"></i>
            </button>
        </div>
    `;
    
    return node;
}

function renderSimpleTree(container) {
    const simpleTree = document.createElement('div');
    simpleTree.className = 'simple-tree';
    
    familyTree.members.forEach(member => {
        const node = createMemberNode(member);
        simpleTree.appendChild(node);
    });
    
    container.appendChild(simpleTree);
}

function filterTree(filterType) {
    // This is a simplified filter - in a real app, you would update the tree visualization
    showToast(`Filter: ${filterType}`, 'info');
}

function zoomIn() {
    const container = document.querySelector('.tree-container');
    const currentScale = parseFloat(container.style.transform?.replace('scale(', '') || 1);
    container.style.transform = `scale(${Math.min(currentScale + 0.1, 2)})`;
}

function zoomOut() {
    const container = document.querySelector('.tree-container');
    const currentScale = parseFloat(container.style.transform?.replace('scale(', '') || 1);
    container.style.transform = `scale(${Math.max(currentScale - 0.1, 0.5)})`;
}

function resetView() {
    const container = document.querySelector('.tree-container');
    container.style.transform = 'scale(1)';
}

// =====================
// MEMBERS LIST
// =====================

function renderMembersList() {
    const container = document.getElementById('membersList');
    const emptyState = document.getElementById('emptyMembers');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (familyTree.members.length === 0) {
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Filter members based on search and filter
    let filteredMembers = familyTree.members;
    
    if (searchQuery) {
        filteredMembers = filteredMembers.filter(member => 
            member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.birthPlace?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    
    if (currentFilter !== 'all') {
        filteredMembers = filteredMembers.filter(member => {
            // Simplified filter logic
            if (currentFilter === 'parents') {
                // Members who have children
                return familyTree.relationships.some(rel => 
                    rel.type === 'child' && rel.member2 === member.id
                );
            } else if (currentFilter === 'children') {
                // Members who have parents
                return familyTree.relationships.some(rel => 
                    rel.type === 'child' && rel.member1 === member.id
                );
            }
            return true;
        });
    }
    
    // Render members
    filteredMembers.forEach(member => {
        const memberCard = createMemberCard(member);
        container.appendChild(memberCard);
    });
}

function createMemberCard(member) {
    const card = document.createElement('div');
    card.className = 'member-card';
    
    // Find relationships
    const parents = getParents(member.id);
    const spouse = getSpouse(member.id);
    const children = getChildren(member.id);
    
    card.innerHTML = `
        <div class="card-header">
            <div class="member-avatar ${member.gender}">
                <i class="fas fa-${member.gender === 'male' ? 'male' : 'female'}"></i>
            </div>
            <div class="member-main-info">
                <h4>${member.name}</h4>
                <p class="member-nickname">${member.nickname || ''}</p>
                <div class="member-tags">
                    <span class="tag gender">${member.gender === 'male' ? 'Laki-laki' : 'Perempuan'}</span>
                    ${member.birthDate ? `<span class="tag age">${calculateAge(member.birthDate)} tahun</span>` : ''}
                </div>
            </div>
            <div class="member-actions">
                <button class="btn-icon" onclick="editMember(${member.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon" onclick="viewMember(${member.id})" title="Lihat Detail">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteMember(${member.id})" title="Hapus">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        
        <div class="card-body">
            ${member.birthPlace ? `<p><i class="fas fa-map-marker-alt"></i> ${member.birthPlace}</p>` : ''}
            ${member.birthDate ? `<p><i class="fas fa-birthday-cake"></i> ${formatDate(member.birthDate)}</p>` : ''}
            ${member.notes ? `<p class="member-notes">${member.notes}</p>` : ''}
        </div>
        
        <div class="card-footer">
            <div class="relationships">
                ${parents.length > 0 ? `
                    <div class="relationship">
                        <small>Orang Tua:</small>
                        <div>${parents.map(p => p.name).join(', ')}</div>
                    </div>
                ` : ''}
                ${spouse ? `
                    <div class="relationship">
                        <small>Pasangan:</small>
                        <div>${spouse.name}</div>
                    </div>
                ` : ''}
                ${children.length > 0 ? `
                    <div class="relationship">
                        <small>Anak:</small>
                        <div>${children.map(c => c.name).join(', ')}</div>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    return card;
}

function searchMembers(query) {
    searchQuery = query;
    renderMembersList();
}

function setFilter(filter) {
    currentFilter = filter;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderMembersList();
}

// =====================
// RELATIONSHIP HELPERS
// =====================

function getParents(memberId) {
    const parentIds = familyTree.relationships
        .filter(rel => rel.type === 'child' && rel.member1 === memberId)
        .map(rel => rel.member2);
    
    return familyTree.members.filter(m => parentIds.includes(m.id));
}

function getSpouse(memberId) {
    const spouseRelation = familyTree.relationships.find(rel => 
        rel.type === 'spouse' && 
        (rel.member1 === memberId || rel.member2 === memberId)
    );
    
    if (!spouseRelation) return null;
    
    const spouseId = spouseRelation.member1 === memberId ? 
                    spouseRelation.member2 : spouseRelation.member1;
    
    return familyTree.members.find(m => m.id === spouseId);
}

function getChildren(memberId) {
    const childrenIds = familyTree.relationships
        .filter(rel => rel.type === 'child' && rel.member2 === memberId)
        .map(rel => rel.member1);
    
    return familyTree.members.filter(m => childrenIds.includes(m.id));
}

// =====================
// UTILITY FUNCTIONS
// =====================

function updateStats() {
    document.getElementById('totalMembers').textContent = familyTree.members.length;
    
    // Calculate tree depth (simplified)
    const depth = calculateTreeDepth();
    document.getElementById('treeDepth').textContent = depth;
    
    document.getElementById('totalRelations').textContent = familyTree.relationships.length;
    
    // Update oldest/youngest
    if (familyTree.members.length > 0) {
        const membersWithAge = familyTree.members
            .filter(m => m.birthDate)
            .sort((a, b) => new Date(a.birthDate) - new Date(b.birthDate));
        
        if (membersWithAge.length > 0) {
            document.getElementById('oldestMember').textContent = membersWithAge[0].name;
            document.getElementById('youngestMember').textContent = membersWithAge[membersWithAge.length - 1].name;
        }
    }
}

function calculateTreeDepth() {
    // Simplified depth calculation
    if (familyTree.members.length === 0) return 0;
    
    let maxDepth = 1;
    familyTree.members.forEach(member => {
        let depth = 1;
        let currentMember = member;
        
        while (true) {
            const parents = getParents(currentMember.id);
            if (parents.length === 0) break;
            currentMember = parents[0];
            depth++;
        }
        
        maxDepth = Math.max(maxDepth, depth);
    });
    
    return maxDepth;
}

function calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    
    return age;
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// =====================
// IMPORT/EXPORT
// =====================

function exportTree() {
    const dataStr = JSON.stringify(familyTree, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `family-tree-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Data berhasil diexport!', 'success');
}

function importData() {
    const fileInput = document.getElementById('importFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('Pilih file terlebih dahulu', 'warning');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            // Validate structure
            if (!importedData.members || !Array.isArray(importedData.members)) {
                throw new Error('Format file tidak valid');
            }
            
            // Confirm import
            if (confirm(`Akan mengimpor ${importedData.members.length} anggota. Data saat ini akan diganti. Lanjutkan?`)) {
                familyTree = importedData;
                saveToLocalStorage();
                initializeApp();
                showToast('Data berhasil diimport!', 'success');
                closeModal();
            }
        } catch (error) {
            showToast('Error: ' + error.message, 'error');
        }
    };
    
    reader.readAsText(file);
}

function clearData() {
    if (confirm('Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
        localStorage.removeItem('familyTree');
        familyTree = { name: "Keluarga Baru", members: [], relationships: [] };
        initializeApp();
        showToast('Semua data telah dihapus', 'info');
    }
}

// =====================
// MODAL & NOTIFICATIONS
// =====================

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'block';
    setTimeout(() => modal.classList.add('show'), 10);
}

function closeModal() {
    const modal = document.getElementById('importModal');
    modal.classList.remove('show');
    setTimeout(() => modal.style.display = 'none', 300);
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    
    // Set message and type
    toast.textContent = message;
    toast.className = `toast ${type}`;
    
    // Show toast
    toast.classList.add('show');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// =====================
// EVENT LISTENERS
// =====================

function setupEventListeners() {
    // Form submission
    const form = document.getElementById('addMemberForm');
    if (form) {
        form.addEventListener('submit', addMember);
    }
    
    // Close modal on click outside
    const modal = document.getElementById('importModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });
    }
    
    // Search input
    const searchInput = document.getElementById('searchMember');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            searchMembers(e.target.value);
        });
    }
    
    // Window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            const navLinks = document.querySelector('.nav-links');
            navLinks.classList.remove('show');
        }
    });
}

// =====================
// VISUAL EFFECTS
// =====================

function createBubbles() {
    const header = document.querySelector('header');
    if (!header) return;
    
    const colors = ['#4F46E5', '#10B981', '#EC4899', '#F97316'];
    
    for (let i = 0; i < 15; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.style.cssText = `
            position: absolute;
            width: ${Math.random() * 60 + 20}px;
            height: ${Math.random() * 60 + 20}px;
            left: ${Math.random() * 100}%;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            opacity: 0.1;
            border-radius: 50%;
            animation: floatBubble ${Math.random() * 20 + 10}s infinite linear;
            animation-delay: ${Math.random() * 5}s;
        `;
        header.appendChild(bubble);
    }
}

// =====================
// DEMO FUNCTIONS
// =====================

function showSample() {
    if (!confirm('Muat contoh data keluarga? Data saat ini akan diganti.')) return;
    
    familyTree.members = [...sampleMembers];
    familyTree.relationships = [...sampleRelationships];
    saveToLocalStorage();
    initializeApp();
    showSection('tree');
}

function shareTree() {
    // In a real app, this would generate a shareable link
    // For now, just show a message
    showToast('Fitur share akan datang!', 'info');
}

function viewMember(memberId) {
    const member = familyTree.members.find(m => m.id === memberId);
    if (!member) return;
    
    alert(`Detail Anggota:\n\nNama: ${member.name}\nPanggilan: ${member.nickname || '-'}\nJenis Kelamin: ${member.gender === 'male' ? 'Laki-laki' : 'Perempuan'}\nTempat Lahir: ${member.birthPlace || '-'}\nTanggal Lahir: ${member.birthDate ? formatDate(member.birthDate) : '-'}\nCatatan: ${member.notes || '-'}`);
}

// =====================
// ADDITIONAL CSS STYLES
// =====================

// Add to existing style.css or create new CSS
const additionalStyles = `
/* Add these to your existing style.css */

.tree-node {
    background: white;
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    box-shadow: var(--shadow-md);
    margin: 1rem;
    min-width: 250px;
    transition: all var(--transition-fast);
}

.tree-node:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lg);
}

.tree-node.male {
    border-left: 4px solid var(--primary);
}

.tree-node.female {
    border-left: 4px solid var(--accent-pink);
}

.node-avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
}

.node-avatar.male {
    background: var(--primary);
}

.node-avatar.female {
    background: var(--accent-pink);
}

.member-card {
    background: white;
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    box-shadow: var(--shadow-md);
    transition: all var(--transition-fast);
}

.member-card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lg);
}

.member-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.75rem;
}

.member-avatar.male {
    background: var(--primary);
}

.member-avatar.female {
    background: var(--accent-pink);
}

.tag {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 500;
    margin-right: 0.5rem;
}

.tag.gender {
    background: var(--light-gray);
    color: var(--text);
}

.tag.age {
    background: var(--secondary-light);
    color: var(--dark);
}

.btn-icon {
    background: none;
    border: none;
    color: var(--gray);
    cursor: pointer;
    padding: 0.5rem;
    border-radius: var(--radius-sm);
    transition: all var(--transition-fast);
}

.btn-icon:hover {
    background: var(--light-gray);
    color: var(--primary);
}

.btn-icon.delete:hover {
    color: var(--danger);
}

.toast {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    padding: 1rem 1.5rem;
    border-radius: var(--radius-lg);
    background: white;
    box-shadow: var(--shadow-xl);
    color: var(--text);
    transform: translateY(100px);
    opacity: 0;
    transition: all var(--transition-normal);
    z-index: 1001;
}

.toast.show {
    transform: translateY(0);
    opacity: 1;
}

.toast.success {
    border-left: 4px solid var(--success);
}

.toast.error {
    border-left: 4px solid var(--danger);
}

.toast.info {
    border-left: 4px solid var(--info);
}

.toast.warning {
    border-left: 4px solid var(--warning);
}

.modal {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1002;
    opacity: 0;
    transition: opacity var(--transition-normal);
}

.modal.show {
    opacity: 1;
}

.modal-content {
    background: white;
    border-radius: var(--radius-lg);
    max-width: 500px;
    margin: 10vh auto;
    transform: translateY(-50px);
    transition: transform var(--transition-normal);
}

.modal.show .modal-content {
    transform: translateY(0);
}

@media (max-width: 768px) {
    .nav-links {
        display: none;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        flex-direction: column;
        padding: 1rem;
        box-shadow: var(--shadow-md);
    }
    
    .nav-links.show {
        display: flex;
    }
    
    .mobile-menu {
        display: block;
    }
    
    .hero {
        grid-template-columns: 1fr;
        text-align: center;
    }
    
    .hero-actions {
        justify-content: center;
    }
    
    .form-container {
        grid-template-columns: 1fr;
    }
}
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);