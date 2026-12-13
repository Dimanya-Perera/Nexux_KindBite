import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppText, Button, Card, Field } from '@/ui';
import { CommunityScreen } from './CommunityScreen';

const questions = [
  ['How do I claim a meal?', 'Open a meal from Home or the food map, choose pickup or volunteer delivery, then confirm the claim.'],
  ['Where is my handover QR code?', 'Open your current order. For volunteer delivery, choose View delivery and then Go to QR Code.'],
  ['Can I cancel a claim?', 'You can cancel within three minutes of claiming as long as pickup has not been confirmed.'],
] as const;
const draftKey = 'kindbite.support.draft';

export function SupportScreen() {
  const [expanded, setExpanded] = useState<string>();
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(draftKey).then((draft) => {
      if (active) setMessage(draft ?? '');
    }).catch(() => {
      if (active) setStatus('Could not load the support draft.');
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  async function saveDraft() {
    setSaving(true);
    try {
      await AsyncStorage.setItem(draftKey, message.trim());
      setStatus('Draft saved on this device.');
    } catch {
      setStatus('Could not save the draft. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <CommunityScreen title="Help and Support">
      <Card>
        <AppText role="subheading">Frequently asked questions</AppText>
        {questions.map(([question, answer]) => (
          <Card key={question} tone="warm">
            <Button variant="outlined" onPress={() => setExpanded(expanded === question ? undefined : question)}>
              {question}
            </Button>
            {expanded === question && <AppText>{answer}</AppText>}
          </Card>
        ))}
      </Card>
      <Card>
        <AppText role="subheading">Describe an issue</AppText>
        <AppText tone="muted">Support drafts stay on this device in the preview.</AppText>
        <Field label="Your message" multiline value={message} editable={ready && !saving}
          onChangeText={(value) => { setMessage(value); setStatus(''); }} />
        <Button disabled={!ready || saving || !message.trim()} onPress={() => void saveDraft()}>
          Save support draft
        </Button>
        {status ? <AppText accessibilityLiveRegion="polite">{status}</AppText> : null}
      </Card>
    </CommunityScreen>
  );
}
