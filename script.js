// ===================================
// DOM ELEMENTS
// ===================================
const elements = {
    // Input elements
    qrContent: document.getElementById('qrContent'),
    typeButtons: document.querySelectorAll('.type-btn'),
    
    // Customization elements
    sizeSlider: document.getElementById('sizeSlider'),
    sizeValue: document.getElementById('sizeValue'),
    fgColor: document.getElementById('fgColor'),
    fgColorText: document.getElementById('fgColorText'),
    bgColor: document.getElementById('bgColor'),
    bgColorText: document.getElementById('bgColorText'),
    errorCorrection: document.getElementById('errorCorrection'),
    
    // Preset buttons
    presetButtons: document.querySelectorAll('.preset-btn'),
    
    // Generate button
    generateBtn: document.getElementById('generateBtn'),
    
    // Preview elements
    qrContainer: document.getElementById('qrContainer'),
    qrCanvas: document.getElementById('qrCanvas'),
    downloadSection: document.getElementById('downloadSection'),
    
    // Download buttons
    downloadPNG: document.getElementById('downloadPNG'),
    downloadSVG: document.getElementById('downloadSVG'),
    
    // Info elements
    formatInfo: document.getElementById('formatInfo'),
    sizeInfo: document.getElementById('sizeInfo'),
    ecInfo: document.getElementById('ecInfo'),
    
    // Character count
    charCount: document.querySelector('.char-count')
};

// ===================================
// STATE
// ===================================
const state = {
    currentType: 'text',
    qrCode: null,
    settings: {
        size: 256,
        fgColor: '#000000',
        bgColor: '#FFFFFF',
        errorCorrection: 'M'
    }
};

// ===================================
// INITIALIZATION
// ===================================
function init() {
    setupEventListeners();
    updatePlaceholder();
}

function setupEventListeners() {
    // Type selection
    elements.typeButtons.forEach(btn => {
        btn.addEventListener('click', handleTypeChange);
    });
    
    // Input
    elements.qrContent.addEventListener('input', updateCharCount);
    
    // Size slider
    elements.sizeSlider.addEventListener('input', handleSizeChange);
    
    // Color pickers
    elements.fgColor.addEventListener('input', (e) => handleColorChange('fg', e.target.value));
    elements.fgColorText.addEventListener('input', (e) => handleColorTextChange('fg', e.target.value));
    elements.bgColor.addEventListener('input', (e) => handleColorChange('bg', e.target.value));
    elements.bgColorText.addEventListener('input', (e) => handleColorTextChange('bg', e.target.value));
    
    // Error correction
    elements.errorCorrection.addEventListener('change', handleErrorCorrectionChange);
    
    // Preset colors
    elements.presetButtons.forEach(btn => {
        btn.addEventListener('click', handlePresetClick);
    });
    
    // Generate button
    elements.generateBtn.addEventListener('click', generateQRCode);
    
    // Download buttons
    elements.downloadPNG.addEventListener('click', downloadPNG);
    elements.downloadSVG.addEventListener('click', downloadSVG);
    
    // Enter key to generate
    elements.qrContent.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            generateQRCode();
        }
    });
}

// ===================================
// TYPE SELECTION
// ===================================
function handleTypeChange(e) {
    const button = e.currentTarget;
    const type = button.dataset.type;
    
    // Update active state
    elements.typeButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    
    // Update state
    state.currentType = type;
    
    // Update placeholder
    updatePlaceholder();
}

function updatePlaceholder() {
    const placeholders = {
        text: 'Type or paste your text here...',
        url: 'https://example.com',
        email: 'your.email@example.com',
        phone: '+1234567890'
    };
    
    elements.qrContent.placeholder = placeholders[state.currentType];
}

// ===================================
// CHARACTER COUNT
// ===================================
function updateCharCount() {
    const length = elements.qrContent.value.length;
    elements.charCount.textContent = `${length} / 1000`;
    
    if (length > 1000) {
        elements.charCount.style.color = '#EF4444';
    } else if (length > 800) {
        elements.charCount.style.color = '#F59E0B';
    } else {
        elements.charCount.style.color = 'var(--text-muted)';
    }
}

// ===================================
// SIZE CONTROL
// ===================================
function handleSizeChange(e) {
    const size = parseInt(e.target.value);
    state.settings.size = size;
    elements.sizeValue.textContent = `${size}px`;
}

// ===================================
// COLOR CONTROLS
// ===================================
function handleColorChange(type, value) {
    if (type === 'fg') {
        state.settings.fgColor = value;
        elements.fgColorText.value = value.toUpperCase();
    } else {
        state.settings.bgColor = value;
        elements.bgColorText.value = value.toUpperCase();
    }
}

function handleColorTextChange(type, value) {
    // Validate hex color
    const hexPattern = /^#[0-9A-Fa-f]{6}$/;
    
    if (hexPattern.test(value)) {
        if (type === 'fg') {
            state.settings.fgColor = value;
            elements.fgColor.value = value;
        } else {
            state.settings.bgColor = value;
            elements.bgColor.value = value;
        }
    }
}

// ===================================
// ERROR CORRECTION
// ===================================
function handleErrorCorrectionChange(e) {
    state.settings.errorCorrection = e.target.value;
}

// ===================================
// PRESET COLORS
// ===================================
function handlePresetClick(e) {
    const button = e.currentTarget;
    const fgColor = button.dataset.fg;
    const bgColor = button.dataset.bg;
    
    // Update state and inputs
    state.settings.fgColor = fgColor;
    state.settings.bgColor = bgColor;
    
    elements.fgColor.value = fgColor;
    elements.fgColorText.value = fgColor.toUpperCase();
    elements.bgColor.value = bgColor;
    elements.bgColorText.value = bgColor.toUpperCase();
    
    // Visual feedback
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = '';
    }, 150);
}

// ===================================
// QR CODE GENERATION
// ===================================
function generateQRCode() {
    const content = elements.qrContent.value.trim();
    
    // Validate input
    if (!content) {
        showNotification('Please enter some content first', 'error');
        elements.qrContent.focus();
        return;
    }
    
    if (content.length > 1000) {
        showNotification('Content is too long (max 1000 characters)', 'error');
        return;
    }
    
    // Format content based on type
    const formattedContent = formatContent(content, state.currentType);
    
    // Clear previous QR code
    elements.qrContainer.innerHTML = '';
    
    // Create temporary div for QR code generation
    const tempDiv = document.createElement('div');
    
    try {
        // Generate QR code
        const qr = new QRCode(tempDiv, {
            text: formattedContent,
            width: state.settings.size,
            height: state.settings.size,
            colorDark: state.settings.fgColor,
            colorLight: state.settings.bgColor,
            correctLevel: QRCode.CorrectLevel[state.settings.errorCorrection]
        });
        
        // Wait for QR code to be generated
        setTimeout(() => {
            const img = tempDiv.querySelector('img');
            if (img) {
                // Create canvas
                const canvas = document.createElement('canvas');
                canvas.width = state.settings.size;
                canvas.height = state.settings.size;
                const ctx = canvas.getContext('2d');
                
                // Draw image to canvas
                ctx.drawImage(img, 0, 0);
                
                // Display canvas
                canvas.id = 'qrCanvas';
                canvas.className = 'fade-in';
                elements.qrContainer.appendChild(canvas);
                
                // Show download section
                elements.downloadSection.style.display = 'block';
                elements.downloadSection.classList.add('fade-in');
                
                // Update info
                updateInfo();
                
                // Success notification
                showNotification('QR Code generated successfully!', 'success');
            }
        }, 100);
        
    } catch (error) {
        console.error('QR Code generation error:', error);
        showNotification('Error generating QR Code. Please try again.', 'error');
        
        // Show placeholder again
        elements.qrContainer.innerHTML = `
            <div class="qr-placeholder">
                <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <rect x="7" y="7" width="3" height="3"/>
                    <rect x="14" y="7" width="3" height="3"/>
                    <rect x="7" y="14" width="3" height="3"/>
                    <rect x="14" y="14" width="3" height="3"/>
                </svg>
                <p>Error generating QR code</p>
            </div>
        `;
    }
}

// ===================================
// CONTENT FORMATTING
// ===================================
function formatContent(content, type) {
    switch (type) {
        case 'url':
            // Add https:// if not present
            if (!content.match(/^https?:\/\//i)) {
                return 'https://' + content;
            }
            return content;
            
        case 'email':
            return 'mailto:' + content;
            
        case 'phone':
            // Remove non-numeric characters except +
            const cleaned = content.replace(/[^\d+]/g, '');
            return 'tel:' + cleaned;
            
        case 'text':
        default:
            return content;
    }
}

// ===================================
// INFO UPDATE
// ===================================
function updateInfo() {
    const ecLevels = {
        'L': 'Low (7%)',
        'M': 'Medium (15%)',
        'Q': 'Quartile (25%)',
        'H': 'High (30%)'
    };
    
    elements.formatInfo.textContent = state.currentType.toUpperCase();
    elements.sizeInfo.textContent = `${state.settings.size}×${state.settings.size}px`;
    elements.ecInfo.textContent = ecLevels[state.settings.errorCorrection];
}

// ===================================
// DOWNLOAD FUNCTIONS
// ===================================
function downloadPNG() {
    const canvas = document.getElementById('qrCanvas');
    if (!canvas) {
        showNotification('Please generate a QR code first', 'error');
        return;
    }
    
    try {
        // Convert canvas to blob
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `qr-code-${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            showNotification('QR Code downloaded as PNG', 'success');
        });
    } catch (error) {
        console.error('Download error:', error);
        showNotification('Error downloading QR Code', 'error');
    }
}

function downloadSVG() {
    const canvas = document.getElementById('qrCanvas');
    if (!canvas) {
        showNotification('Please generate a QR code first', 'error');
        return;
    }
    
    try {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const svg = canvasToSVG(imageData, canvas.width, canvas.height);
        
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `qr-code-${Date.now()}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('QR Code downloaded as SVG', 'success');
    } catch (error) {
        console.error('Download error:', error);
        showNotification('Error downloading QR Code', 'error');
    }
}

// ===================================
// CANVAS TO SVG CONVERSION
// ===================================
function canvasToSVG(imageData, width, height) {
    const { data } = imageData;
    const pixelSize = 1;
    
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
    svg += `<rect width="${width}" height="${height}" fill="${state.settings.bgColor}"/>`;
    
    // Group consecutive pixels for optimization
    let currentY = -1;
    let rects = [];
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Check if pixel is dark (foreground)
            const isDark = (r + g + b) / 3 < 128;
            
            if (isDark) {
                rects.push(`<rect x="${x}" y="${y}" width="${pixelSize}" height="${pixelSize}" fill="${state.settings.fgColor}"/>`);
            }
        }
    }
    
    svg += rects.join('');
    svg += '</svg>';
    
    return svg;
}

// ===================================
// NOTIFICATIONS
// ===================================
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#EF4444' : type === 'success' ? '#10B981' : '#6366F1'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        font-family: var(--font-display);
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===================================
// UTILITY FUNCTIONS
// ===================================
function isValidURL(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function isValidPhone(phone) {
    const re = /^[\d\s\-\+\(\)]+$/;
    return re.test(phone);
}

// ===================================
// KEYBOARD SHORTCUTS
// ===================================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus on input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        elements.qrContent.focus();
        elements.qrContent.select();
    }
    
    // Ctrl/Cmd + Enter to generate
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        generateQRCode();
    }
    
    // Ctrl/Cmd + S to download PNG
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (document.getElementById('qrCanvas')) {
            downloadPNG();
        }
    }
});

// ===================================
// AUTO-SAVE TO LOCALSTORAGE
// ===================================
function saveState() {
    try {
        localStorage.setItem('qrGeneratorState', JSON.stringify({
            content: elements.qrContent.value,
            type: state.currentType,
            settings: state.settings
        }));
    } catch (e) {
        console.warn('Could not save state:', e);
    }
}

function loadState() {
    try {
        const saved = localStorage.getItem('qrGeneratorState');
        if (saved) {
            const data = JSON.parse(saved);
            
            // Restore content
            if (data.content) {
                elements.qrContent.value = data.content;
                updateCharCount();
            }
            
            // Restore type
            if (data.type) {
                state.currentType = data.type;
                elements.typeButtons.forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.type === data.type);
                });
                updatePlaceholder();
            }
            
            // Restore settings
            if (data.settings) {
                state.settings = { ...state.settings, ...data.settings };
                elements.sizeSlider.value = state.settings.size;
                handleSizeChange({ target: elements.sizeSlider });
                handleColorChange('fg', state.settings.fgColor);
                handleColorChange('bg', state.settings.bgColor);
                elements.errorCorrection.value = state.settings.errorCorrection;
            }
        }
    } catch (e) {
        console.warn('Could not load state:', e);
    }
}

// Save state on change
elements.qrContent.addEventListener('input', saveState);
elements.sizeSlider.addEventListener('change', saveState);
elements.fgColor.addEventListener('change', saveState);
elements.bgColor.addEventListener('change', saveState);
elements.errorCorrection.addEventListener('change', saveState);

// ===================================
// INITIALIZE APP
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    init();
    loadState();
    console.log('🎯 QR Code Generator initialized!');
    console.log('💡 Tip: Press Ctrl/Cmd + K to focus input, Ctrl/Cmd + Enter to generate');
});

// ===================================
// EXPORT FOR MODULE USE
// ===================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateQRCode,
        downloadPNG,
        downloadSVG
    };
}
