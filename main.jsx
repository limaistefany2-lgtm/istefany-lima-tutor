import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './istefany_lima_tutor.jsx';

class ErrorBoundary extends React.Component {
constructor(props) {
super(props);
this.state = { error: null };
}
static getDerivedStateFromError(error) {
return { error };
}
render() {
if (this.state.error) {
return (
<div style={{ padding: 24, fontFamily: 'sans-serif', color: '#5E1B28' }}>
Ops! Algo impediu o carregamento:
<pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
{String(this.state.error)}


);
}
return this.props.children;
}
}

ReactDOM.createRoot(document.getElementById('root')).render(



);
