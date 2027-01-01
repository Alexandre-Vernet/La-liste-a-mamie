import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

const CONTACT_URL = 'https://github.com/Alexandre-Vernet/La-liste-a-mamie/issues';
const LAST_UPDATED = '1er janvier 2027';

@Component({
  selector: 'app-privacy-page',
  imports: [RouterLink],
  templateUrl: './privacy-page.html',
  styleUrl: './privacy-page.scss',
})
export class PrivacyPage {
  protected readonly contactUrl = CONTACT_URL;
  protected readonly lastUpdated = `Dernière mise à jour : ${LAST_UPDATED}`;
}
