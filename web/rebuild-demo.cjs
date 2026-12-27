const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
process.chdir(__dirname)
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'finstream-'))
try{
 const json=fs.readFileSync('../FinStream-Demo.html','utf8').split('window.snapshot=')[1].split(';</script>')[0]
 if(JSON.parse(json).rows.length!==600)throw Error('Unexpected demo snapshot')
 const file=path.join(temp,'snapshot.json')
 fs.writeFileSync(file,json)
 process.argv=[process.execPath,'build.cjs',file,'../public/dashboard.html']
 require('./build.cjs')
 fs.copyFileSync('../public/dashboard.html','../FinStream-Demo.html')
}finally{fs.rmSync(temp,{recursive:true,force:true})}
