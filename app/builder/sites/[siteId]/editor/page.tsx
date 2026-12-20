import BuilderApp from '../../../BuilderApp';
export default async function EditorPage({params}:{params:Promise<{siteId:string}>}){const {siteId}=await params;return <BuilderApp mode="editor" siteId={siteId}/>;}
