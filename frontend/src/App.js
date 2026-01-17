import SmartCanvas from './pages/SmartCanvas';

function App() {
  const handleBackToDashboard = () => {
    // In the mini-project, we don't have a dashboard, so we'll just stay on the same page
    console.log('Back to dashboard clicked');
  };

  return (
    <div className="App">
      <SmartCanvas onBack={handleBackToDashboard} />
    </div>
  );
}

export default App;