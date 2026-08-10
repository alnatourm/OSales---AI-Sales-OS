const fs = require('fs');
let code = fs.readFileSync('src/pages/BiDashboards.tsx', 'utf8');

code = code.replace("import React, { useState } from 'react';", "import React, { useState, useEffect } from 'react';");
code = code.replace("import { useState, useEffect } from 'react';", "");

code = code.replace(/widget\.data/g, "([])");

fs.writeFileSync('src/pages/BiDashboards.tsx', code);
console.log('Fixed BiDashboards');
