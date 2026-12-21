import React, { useState } from 'react';
import { assetUrl } from '../../screen/services/api';

export const nameOf = (u) => (['admin', 'staff'].includes(u?.userType) && u?.staffDetails?.fullName) || (u?.userType === 'business'
  ? u?.businessDetails?.companyName || u?.businessDetails?.contactPerson
  : `${u?.personalDetails?.firstName || ''} ${u?.personalDetails?.lastName || ''}`.trim()) || u?.email?.split('@')[0] || 'U';

/** Shows the user's uploaded photo/logo, or their initial when there is none. Inherits size and shape from className. */
export default function UserAvatar({ user, className = '', style, alt, fallback, as: Tag = 'span', ...rest }) {
  const [broken, setBroken] = useState(false);
  const src = user?.profile?.avatar && !broken ? assetUrl(user.profile.avatar) : null;
  return (
    <Tag {...rest} className={`${className} ua ${src ? 'ua--img' : ''}`} style={src ? { overflow: 'hidden', padding: 0, ...style } : style}>
      {src
        ? <img src={src} alt={alt || nameOf(user)} onError={() => setBroken(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit', display: 'block' }} />
        : fallback ?? nameOf(user).charAt(0).toUpperCase()}
    </Tag>
  );
}
