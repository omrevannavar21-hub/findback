import { useMeta } from '../../context/MetaContext.jsx';
import { formatDate, formatStatusLabel } from '../../utils/format.js';
import { StatusLabel } from '../ui/StatusLabel.jsx';
import styles from './ItemFacts.module.css';

export function ItemFacts({ item }) {
  const { categoryLabel, zoneLabel, floorLabel, desk } = useMeta();

  const floorText = item.floor ? floorLabel(item.floor) : '';
  const locationDetailText = item.locationDetail ? item.locationDetail.trim() : '';
  const heldAtText =
    item.type === 'found'
      ? item.heldAt === 'at-desk'
        ? `Security office (${desk?.name || 'Security desk, Admin building'})`
        : 'The finder'
      : '';

  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th scope="row">Post type</th>
          <td>
            <StatusLabel status={item.type} />
          </td>
        </tr>
        <tr>
          <th scope="row">Kind of item</th>
          <td>{categoryLabel(item.category)}</td>
        </tr>
        <tr>
          <th scope="row">Spotted at</th>
          <td>
            {item.zone === 'other' && locationDetailText
              ? locationDetailText
              : zoneLabel(item.zone)}
          </td>
        </tr>
        {floorText && (
          <tr>
            <th scope="row">Level</th>
            <td>{floorText}</td>
          </tr>
        )}
        {locationDetailText && item.zone !== 'other' && (
          <tr>
            <th scope="row">Exact spot</th>
            <td>{locationDetailText}</td>
          </tr>
        )}
        <tr>
          <th scope="row">Date</th>
          <td>{formatDate(item.date)}</td>
        </tr>
        {heldAtText && (
          <tr>
            <th scope="row">Currently with</th>
            <td>{heldAtText}</td>
          </tr>
        )}
        {!item.detailsHidden && item.color && (
          <tr>
            <th scope="row">Colour</th>
            <td>{item.color}</td>
          </tr>
        )}
        {!item.detailsHidden && item.brand && (
          <tr>
            <th scope="row">Make</th>
            <td>{item.brand}</td>
          </tr>
        )}
        <tr>
          <th scope="row">Progress</th>
          <td>
            <StatusLabel status={item.status} label={formatStatusLabel(item.status)} />
          </td>
        </tr>
      </tbody>
    </table>
  );
}
