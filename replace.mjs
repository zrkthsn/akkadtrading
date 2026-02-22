import fs from 'fs';
import path from 'path';

const searchRegexes = [
    { regex: /96103052854/g, replace: '96170994538' },
    { regex: /\+961 03 052 854/g, replace: '+961 70 994 538' },
    { regex: /\+96103052854/g, replace: '+96170994538' },
    { regex: /96176433359/g, replace: '96170994538' },
    { regex: /invelta\.xyz@gmail\.com/gi, replace: 'info@mantashautomotives.com' },
    { regex: /invelta\.xyz/gi, replace: 'mantashautomotives.com' },
    { regex: /\bINVELTA\b/g, replace: 'MANTASH AUTOMOTIVES' },
    { regex: /\bInvelta\b/g, replace: 'MANTASH AUTOMOTIVES' },
    { regex: /\binvelta\b/g, replace: 'MANTASH AUTOMOTIVES' },
    { regex: /alt="invelta"/g, replace: 'alt="MANTASH AUTOMOTIVES"' }
];

function processDirectory(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            processDirectory(fullPath);
        } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let changed = false;
            for (const { regex, replace } of searchRegexes) {
                if (regex.test(content)) {
                    content = content.replace(regex, replace);
                    changed = true;
                }
            }
            if (changed) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated ${fullPath}`);
            }
        }
    }
}

// Process src folder
processDirectory('/Users/saibaaworld/mantashautomotive/src');

// Process index.html explicitly
let indexContent = fs.readFileSync('/Users/saibaaworld/mantashautomotive/index.html', 'utf8');
let indexChanged = false;
let finalContent = indexContent;
for (const { regex, replace } of searchRegexes) {
    if (regex.test(finalContent)) {
        finalContent = finalContent.replace(regex, replace);
        indexChanged = true;
    }
}
if (indexChanged) {
    fs.writeFileSync('/Users/saibaaworld/mantashautomotive/index.html', finalContent, 'utf8');
    console.log('Updated index.html');
}
