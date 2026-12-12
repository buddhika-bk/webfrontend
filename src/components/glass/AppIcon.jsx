// iOS-style icon set for the dashboards (Ionicons 5 — Apple-like line icons, MIT licensed).
// <Ico g="📦" /> maps a legacy emoji/glyph to its icon; unknown glyphs fall back to the text.
import React from 'react';
import {
  IoCheckmark, IoClose, IoClipboardOutline, IoClipboard, IoHourglassOutline, IoAttach, IoGridOutline, IoGrid,
  IoRocketOutline, IoRocket, IoCreateOutline, IoCreate, IoKeyOutline, IoKey, IoAppsOutline, IoApps, IoCubeOutline, IoCube,
  IoAnalyticsOutline, IoAnalytics, IoCardOutline, IoCard, IoPauseCircleOutline, IoPauseCircle, IoMailOutline, IoMail,
  IoBusinessOutline, IoBusiness, IoWarningOutline, IoArrowForward, IoArrowBack, IoSend, IoPersonOutline, IoPerson,
  IoPeopleOutline, IoPeople, IoCallOutline, IoStorefrontOutline, IoGlobeOutline, IoEarthOutline, IoLocationOutline,
  IoMapOutline, IoMailOpenOutline, IoCartOutline, IoCart, IoLaptopOutline, IoPhonePortraitOutline, IoWalletOutline,
  IoColorPaletteOutline, IoCloudOutline, IoLocateOutline, IoRefresh, IoChatbubbleEllipsesOutline, IoChatbubbleEllipses,
  IoLockClosedOutline, IoEyeOffOutline, IoEyeOutline, IoStar, IoBarbellOutline, IoPinOutline, IoEllipseOutline,
  IoLibraryOutline, IoBulbOutline, IoBarChartOutline, IoCheckmarkCircle, IoTrendingUp, IoSettingsOutline,
  IoDocumentTextOutline, IoHandLeftOutline, IoCalendarOutline, IoFlashOutline, IoShieldCheckmarkOutline, IoTrashOutline,
  IoSaveOutline, IoRestaurantOutline, IoRestaurant, IoCutOutline, IoCut, IoSchoolOutline, IoSchool, IoCheckmarkDone,
} from 'react-icons/io5';

// glyph → [outline, filled]
const MAP = {
  '✓': [IoCheckmark], '✕': [IoClose], '✗': [IoClose], '📋': [IoClipboardOutline, IoClipboard], '⏳': [IoHourglassOutline],
  '📎': [IoAttach], '▦': [IoGridOutline, IoGrid], '🚀': [IoRocketOutline, IoRocket], '✎': [IoCreateOutline, IoCreate],
  '✏': [IoCreateOutline, IoCreate], '⚿': [IoKeyOutline, IoKey], '🔐': [IoKeyOutline, IoKey], '◈': [IoAppsOutline, IoApps],
  '❐': [IoCubeOutline, IoCube], '📦': [IoCubeOutline, IoCube], '◉': [IoAnalyticsOutline, IoAnalytics],
  '💳': [IoCardOutline, IoCard], '⏸': [IoPauseCircleOutline, IoPauseCircle], '✉': [IoMailOutline, IoMail],
  '📧': [IoMailOutline, IoMail], '🏢': [IoBusinessOutline, IoBusiness], '🏙': [IoMapOutline], '⚠': [IoWarningOutline],
  '→': [IoArrowForward], '←': [IoArrowBack], '➤': [IoSend], '👤': [IoPersonOutline, IoPerson], '👥': [IoPeopleOutline, IoPeople],
  '📞': [IoCallOutline], '🏭': [IoStorefrontOutline], '🌐': [IoGlobeOutline], '🌍': [IoEarthOutline], '📍': [IoLocationOutline],
  '📮': [IoMailOpenOutline], '🛒': [IoCartOutline, IoCart], '💻': [IoLaptopOutline], '📱': [IoPhonePortraitOutline],
  '💰': [IoWalletOutline], '🎨': [IoColorPaletteOutline], '☁': [IoCloudOutline], '🎯': [IoLocateOutline], '🔄': [IoRefresh],
  '↻': [IoRefresh], '💬': [IoChatbubbleEllipsesOutline, IoChatbubbleEllipses], '🔒': [IoLockClosedOutline], '🙈': [IoEyeOffOutline],
  '👁': [IoEyeOutline], '👀': [IoEyeOutline], '⭐': [IoStar], '💪': [IoBarbellOutline], '📌': [IoPinOutline], '○': [IoEllipseOutline],
  '◌': [IoEllipseOutline], '🏦': [IoLibraryOutline], '💡': [IoBulbOutline], '📊': [IoBarChartOutline], '✅': [IoCheckmarkCircle],
  '📈': [IoTrendingUp], '⚙': [IoSettingsOutline], '📄': [IoDocumentTextOutline], '👋': [IoHandLeftOutline],
  '📅': [IoCalendarOutline], '⚡': [IoFlashOutline], '👑': [IoShieldCheckmarkOutline], '🗑': [IoTrashOutline], '💾': [IoSaveOutline],
  '🍽': [IoRestaurantOutline, IoRestaurant], '💇': [IoCutOutline, IoCut], '🎓': [IoSchoolOutline, IoSchool], '✔': [IoCheckmarkDone],
};

export const GLYPHS = Object.keys(MAP);

export default function Ico({ g, filled = false, className = '', ...rest }) {
  if (g != null && typeof g !== 'string') return g;
  const entry = MAP[String(g ?? '').replace(/️/g, '').trim()];
  if (!entry) return g ?? null;
  const C = (filled && entry[1]) || entry[0];
  return <C className={`ai ${className}`.trim()} aria-hidden="true" focusable="false" {...rest} />;
}
