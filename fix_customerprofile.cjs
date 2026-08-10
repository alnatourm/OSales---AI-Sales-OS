const fs = require('fs');
let code = fs.readFileSync('src/pages/CustomerProfile.tsx', 'utf8');

code = code.replace("import { useParams, Link } from 'react-router-dom';",
                    "import { useParams, Link, useNavigate } from 'react-router-dom';");

fs.writeFileSync('src/pages/CustomerProfile.tsx', code);
console.log('Fixed CustomerProfile');
