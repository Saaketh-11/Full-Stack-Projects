import Login from "./Login";
import Register from "./Register";
import Upload from "./Upload";
import Reports from "./Reports";
import Vitals from "./Vitals";

function App() {
  return (
    <div>
      <h1>Health Wallet</h1>
      <Register />
      <Login />
      <Upload />
      <Reports />
    </div>
  );
}

export default App;
