import { useAuth } from './useAuth';

export const usePermissions = () => {
  const { user, isPlatformAdmin, isTenantAdmin, isChairperson, isTreasurer, isMember } = useAuth();

  const hasRole = (role) => {
    return user?.roles?.includes(role) || false;
  };

  const hasAnyRole = (roles) => {
    return roles.some(role => hasRole(role));
  };

  const canApproveLoans = isChairperson || isTenantAdmin;
  const canDisburseLoans = isTreasurer;
  const canManageMembers = isTenantAdmin || isChairperson;
  const canViewAllLoans = isTenantAdmin || isChairperson || isTreasurer;
  const canManageTenant = isTenantAdmin;
  const canManagePlatform = isPlatformAdmin;
  const canViewReports = isTenantAdmin || isChairperson || isTreasurer;

  return {
    hasRole,
    hasAnyRole,
    isPlatformAdmin,
    isTenantAdmin,
    isChairperson,
    isTreasurer,
    isMember,
    canApproveLoans,
    canDisburseLoans,
    canManageMembers,
    canViewAllLoans,
    canManageTenant,
    canManagePlatform,
    canViewReports,
  };
};