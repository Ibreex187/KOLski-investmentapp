import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loginAsDemo } from '../../features/authSlice';

// Signs in to the shared demo account and opens the dashboard.
export default function useDemoLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [startingDemo, setStartingDemo] = useState(false);

  const startDemo = async () => {
    if (startingDemo) return;
    setStartingDemo(true);
    try {
      await dispatch(loginAsDemo()).unwrap();
      navigate('/dashboard');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Could not start the demo. Please try again.');
    } finally {
      setStartingDemo(false);
    }
  };

  return { startDemo, startingDemo };
}
