import { Button } from '../button/button.web';
import { IconButton } from '../icon-button/icon-button.web';
import { Glyph } from '../icon/icon.web';
import { Text } from '../text/text.web';
import './alert.css';
import { alertIcons, type AlertProps } from './alert.props';

export function Alert({ title, tone = 'muted', detail, action, onClose, level = 2 }: AlertProps) {
  return (
    <div className="ds-alert-around" role={tone === 'negative' ? 'alert' : 'status'}>
      <div className="ds-alert">
        <span className="ds-alert-icon" data-tone={tone}><Glyph name={alertIcons[tone]} size="lg" /></span>
        <div className="ds-alert-main">
          <div className="ds-alert-words">
            <Text kind="section" level={level}>{title}</Text>
            {detail && <Text kind="small" tone="muted">{detail}</Text>}
          </div>
        </div>
        {onClose && <span className="ds-alert-close"><IconButton icon="close" label="Close" size="sm" onPress={onClose} /></span>}
      </div>
      {action && <div className="ds-alert-answer"><Button {...action} variant="primary" /></div>}
    </div>
  );
}
