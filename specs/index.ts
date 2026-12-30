import type { Spec } from './types.ts';
import { text } from './text.ts';
import { stack } from './stack.ts';
import { icon } from './icon.ts';
import { link } from './link.ts';
import { listRow } from './list-row.ts';
import { button } from './button.ts';
import { iconButton } from './icon-button.ts';
import { card } from './card.ts';
import { formField } from './form-field.ts';
import { input } from './input.ts';
import { select } from './select.ts';
import { checkbox } from './checkbox.ts';
import { radioGroup } from './radio-group.ts';
import { switchSpec } from './switch.ts';
import { segmentedControl } from './segmented-control.ts';
import { chipGroup } from './chip-group.ts';
import { datePicker } from './date-picker.ts';
import { avatar } from './avatar.ts';
import { badge } from './badge.ts';
import { menu } from './menu.ts';
import { dialog } from './dialog.ts';
import { sheet } from './sheet.ts';
import { accordion } from './accordion.ts';
import { tabs } from './tabs.ts';
import { tooltip } from './tooltip.ts';
import { emptyState } from './empty-state.ts';
import { alert } from './alert.ts';
import { toast } from './toast.ts';
import { progress } from './progress.ts';
import { skeleton } from './skeleton.ts';
import { popover } from './popover.ts';
import { buttonGroup } from './button-group.ts';
import { splitButton } from './split-button.ts';
import { copyButton } from './copy-button.ts';
import { hoverCard } from './hover-card.ts';
import { avatarGroup } from './avatar-group.ts';
import { statusDot } from './status-dot.ts';
import { kbd } from './kbd.ts';
import { scrollArea } from './scroll-area.ts';
import { expandableText } from './expandable-text.ts';
import { countBadge } from './count-badge.ts';
import { combobox } from './combobox.ts';
import { tagInput } from './tag-input.ts';
import { numberField } from './number-field.ts';
import { slider } from './slider.ts';
import { calendar } from './calendar.ts';
import { dateRangePicker } from './date-range-picker.ts';
import { timePicker } from './time-picker.ts';
import { fileDropzone } from './file-dropzone.ts';
import { avatarUpload } from './avatar-upload.ts';
import { passwordStrength } from './password-strength.ts';
import { inlineEdit } from './inline-edit.ts';
import { addressFinder } from './address-finder.ts';
import { signInForm } from './sign-in-form.ts';
import { breadcrumb } from './breadcrumb.ts';
import { pagination } from './pagination.ts';
import { stepper } from './stepper.ts';
import { tableOfContents } from './table-of-contents.ts';
import { filterToolbar } from './filter-toolbar.ts';
import { announcementBar } from './announcement-bar.ts';
import { cookieConsent } from './cookie-consent.ts';
import { tabBar } from './tab-bar.ts';
import { pageHeader } from './page-header.ts';
import { notificationList } from './notification-list.ts';
import { errorPage } from './error-page.ts';
import { table } from './table.ts';
import { treeView } from './tree-view.ts';
import { timeline } from './timeline.ts';
import { metricCard } from './metric-card.ts';
import { codeBlock } from './code-block.ts';
import { detailsList } from './details-list.ts';
import { lineChart } from './line-chart.ts';
import { barChart } from './bar-chart.ts';
import { sparkline } from './sparkline.ts';
import { donutChart } from './donut-chart.ts';
import { splitBar } from './split-bar.ts';
import { gauge } from './gauge.ts';
import { siteHeader } from './site-header.ts';
import { siteFooter } from './site-footer.ts';
import { hero } from './hero.ts';
import { callToAction } from './call-to-action.ts';
import { articleText } from './article-text.ts';
import { articleCard } from './article-card.ts';
import { promptBox } from './prompt-box.ts';
import { emojiPicker } from './emoji-picker.ts';
import { reactions } from './reactions.ts';
import { rating } from './rating.ts';
import { carousel } from './carousel.ts';
import { photoGrid } from './photo-grid.ts';
import { lightbox } from './lightbox.ts';
import { productCard } from './product-card.ts';
import { countdown } from './countdown.ts';
import { feedbackButton } from './feedback-button.ts';
import { selectionBar } from './selection-bar.ts';
import { pullToRefresh } from './pull-to-refresh.ts';
import { spoiler } from './spoiler.ts';

/** Every spec, agreed or not. */
export const allSpecs: Spec[] = [
  text, stack, icon, link, listRow, button, iconButton, card, formField, input,
  select, checkbox, radioGroup, switchSpec, segmentedControl, chipGroup, datePicker, avatar, badge,
  menu, dialog, sheet, accordion, tabs, tooltip, emptyState, alert, toast, progress, skeleton,
  popover, buttonGroup, splitButton, copyButton, hoverCard, avatarGroup,
  statusDot, kbd, scrollArea, expandableText, countBadge,
  combobox, tagInput, numberField, slider, calendar, dateRangePicker, timePicker,
  fileDropzone, avatarUpload, passwordStrength, inlineEdit, addressFinder, signInForm,
  breadcrumb, pagination, stepper, tableOfContents, filterToolbar, announcementBar, cookieConsent, 
  tabBar, pageHeader, notificationList, errorPage,
  table, treeView, timeline, metricCard, codeBlock, detailsList, 
  lineChart, barChart, sparkline, donutChart, splitBar, gauge, 
  siteHeader, siteFooter, hero, callToAction, articleText, articleCard,

  promptBox, emojiPicker, reactions, rating, 
  carousel, photoGrid, lightbox, productCard, countdown, 
  feedbackButton, selectionBar, pullToRefresh,

  spoiler,

];
/** The ones with code. Only these reach the catalogue, the pages and the skill, so no agent is told to use something that is not there. */
export const specs: Spec[] = allSpecs.filter((s) => s.status !== 'spec');
export const drafts: Spec[] = allSpecs.filter((s) => s.status === 'spec');
