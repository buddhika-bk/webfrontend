import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUser } from '../screen/services/api';

/**
 * Click handler for every "Start your project" / "Get started" button.
 * Signed-in clients go to the Services tab of their dashboard; everyone else goes to
 * the login page, which opens that same tab after they sign in or register.
 */
export default function useStartProject() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  return useCallback(() => {
    const type = (user || (loading ? getUser() : null))?.userType;
    if (type === 'personal' || type === 'business') navigate(`/${type}/dashboard?tab=service-packages`);
    else if (type === 'admin' || type === 'staff') navigate('/admin/dashboard');
    else navigate('/login?next=services');
  }, [navigate, user, loading]);
}
