const fs = require('fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const generator = require('@babel/generator').default;

const code = fs.readFileSync('src/App.jsx', 'utf8');

const ast = parser.parse(code, {
  sourceType: 'module',
  plugins: ['jsx']
});

const componentsCode = {};
let subcategoryMapCode = '';
let appCode = '';

traverse(ast, {
  VariableDeclaration(path) {
    if (path.parent.type === 'Program') {
      const decl = path.node.declarations[0];
      if (decl && decl.id && decl.id.name) {
         const name = decl.id.name;
         if (name === 'subcategoryMap') {
            subcategoryMapCode = generator(path.node).code;
         } else if (name === 'App') {
            appCode = generator(path.node).code;
         } else if (name[0] === name[0].toUpperCase()) {
            componentsCode[name] = generator(path.node).code;
         }
      }
    }
  }
});

const pagesList = ['Home', 'Shop', 'SellersPage', 'AuthPage', 'Cart', 'AdminDashboard', 'SellerDashboard', 'CustomerDashboard', 'VirtualShopperPage', 'ProductDetail'];
const componentsList = ['DynamicProductGrid', 'HeroSlider', 'FeaturesBanner', 'ProtectedRoute', 'TrackingTimeline', 'UserProfileDropdown'];

if (!fs.existsSync('src/components')) fs.mkdirSync('src/components');
if (!fs.existsSync('src/pages')) fs.mkdirSync('src/pages');

const allKnownNames = [...pagesList, ...componentsList];

function getImports(codeStr, currentName) {
  let imports = `import React from 'react';\n`;
  imports += `import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';\n`;
  imports += `import { ShoppingBag, User, Search, MapPin } from 'lucide-react';\n`;
  
  allKnownNames.forEach(name => {
    if (name !== currentName && codeStr.includes(name)) {
       const isPage = pagesList.includes(name);
       // if we are in a page, importing a component -> '../components/Name'
       // if we are in a component, importing a component -> './Name'
       // if we are in a page, importing a page -> './Name'
       // let's simplify by using absolute imports or relative.
       // src/components/Name or src/pages/Name
       
       const isCurrentPage = pagesList.includes(currentName);
       const targetFolder = isPage ? 'pages' : 'components';
       
       let relativePath = '';
       if (isCurrentPage) {
          if (isPage) relativePath = `./${name}`;
          else relativePath = `../components/${name}`;
       } else {
          if (isPage) relativePath = `../pages/${name}`;
          else relativePath = `./${name}`;
       }
       imports += `import ${name} from '${relativePath}';\n`;
    }
  });
  return imports;
}

// Write Pages and Components
Object.keys(componentsCode).forEach(name => {
   let content = getImports(componentsCode[name], name) + '\n\n';
   if (name === 'Shop') content += subcategoryMapCode + '\n\n';
   content += componentsCode[name] + '\n\n';
   content += `export default ${name};\n`;
   
   const folder = pagesList.includes(name) ? 'pages' : 'components';
   fs.writeFileSync(`src/${folder}/${name}.jsx`, content);
});

// Write new App.jsx
let newAppImports = `import React from 'react';\n`;
newAppImports += `import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';\n`;
newAppImports += `import { ShoppingBag, User, Search, MapPin } from 'lucide-react';\n`;
newAppImports += `import './index.css';\n`;
newAppImports += `import './App.css';\n`;

allKnownNames.forEach(name => {
   if (appCode.includes(name)) {
      const folder = pagesList.includes(name) ? 'pages' : 'components';
      newAppImports += `import ${name} from './${folder}/${name}';\n`;
   }
});

let newAppContent = newAppImports + '\n\n' + appCode + '\n\nexport default App;\n';
fs.writeFileSync('src/App.jsx', newAppContent);

console.log('Refactoring complete!');
