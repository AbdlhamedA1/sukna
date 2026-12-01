import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';
import { useT } from '../lib/i18n';

export function NotFoundPage() {
  const t = useT();
  return (
    <Result
      status="404"
      title="404"
      subTitle={t('The page you requested does not exist.')}
      extra={
        <Link to="/">
          <Button type="primary">{t('Back to Dashboard')}</Button>
        </Link>
      }
    />
  );
}
