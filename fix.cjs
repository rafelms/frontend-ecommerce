const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.jsx')) {
            results.push(file);
        }
    });
    return results;
}

const files = walk('./src');
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // Check if the file has any bg-slate-900 in a button-like context or standard places
    // Actually, any bg-slate-900 that doesn't have text-slate-50 already.
    content = content.replace(/className="([^"]*)bg-slate-900([^"]*)"/g, (match, p1, p2) => {
        const fullClass = p1 + 'bg-slate-900' + p2;
        if (!fullClass.includes('text-slate-50') && !fullClass.includes('text-white')) {
            return `className="${fullClass} text-slate-50"`;
        }
        return match;
    });

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Fixed:', file);
    }
});
