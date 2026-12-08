import { Pipe, PipeTransform } from '@angular/core';
import { KeyValuePair, Organization, Region } from '../models';

@Pipe({ name: 'pbhKvpLookup', standalone: true })
export class KvpLookupPipe implements PipeTransform {
  transform<T>(key: T | null | undefined, items: readonly KeyValuePair<T>[] | null | undefined): KeyValuePair<T> | undefined {
    return items?.find(item => item.key === key);
  }
}
@Pipe({ name: 'pbhKvpDisplay', standalone: true })
export class KvpDisplayPipe implements PipeTransform {
  transform<T>(key: T | null | undefined, items: readonly KeyValuePair<T>[] | null | undefined, fallback = ''): string {
    return items?.find(item => item.key === key)?.value ?? fallback;
  }
}
@Pipe({ name: 'pbhOrganization', standalone: true })
export class OrganizationPipe implements PipeTransform {
  transform(id: string | null | undefined, items: readonly Organization[] | null | undefined, fallback = ''): string {
    return items?.find(item => item.id === id)?.name ?? fallback;
  }
}
@Pipe({ name: 'pbhRegion', standalone: true })
export class RegionPipe implements PipeTransform {
  transform(id: string | null | undefined, items: readonly Region[] | null | undefined, fallback = ''): string {
    return items?.find(item => item.id === id)?.name ?? fallback;
  }
}
@Pipe({ name: 'pbhDirectorate', standalone: true })
export class DirectoratePipe extends OrganizationPipe implements PipeTransform {}
@Pipe({ name: 'pbhWard', standalone: true })
export class WardPipe extends RegionPipe implements PipeTransform {}
export { OrganizationPipe as OrganizationDisplayPipe, RegionPipe as RegionDisplayPipe, DirectoratePipe as DirectorateDisplayPipe, WardPipe as WardDisplayPipe };
